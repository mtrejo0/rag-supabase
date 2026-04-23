import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateEmbedding } from '@/lib/openai';
import { chunkText } from '@/lib/chunking';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check daily upload limit
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const { data: todayDocuments } = await supabase
      .from('documents')
      .select('id')
      .eq('user_id', user.id)
      .gte('created_at', today.toISOString());

    const uploadCount = todayDocuments?.length || 0;
    const dailyLimit = 2;

    if (uploadCount >= dailyLimit) {
      return NextResponse.json({ 
        error: `You have hit your document limit. You can upload ${dailyLimit} documents per day. Try again tomorrow!`
      }, { status: 429 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!file.name.endsWith('.txt')) {
      return NextResponse.json({ error: 'Only .txt files are supported' }, { status: 400 });
    }

    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 });
    }

    const content = await file.text();

    if (!content.trim()) {
      return NextResponse.json({ error: 'File is empty' }, { status: 400 });
    }

    console.log(`📄 Processing file: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`);

    const storagePath = `${user.id}/${Date.now()}_${file.name}`;

    console.log('☁️  Uploading to Supabase Storage...');
    const { error: storageError } = await supabase.storage
      .from('documents')
      .upload(storagePath, file);

    if (storageError) {
      console.error('❌ Storage error:', storageError);
      return NextResponse.json({ error: 'Failed to upload file to storage' }, { status: 500 });
    }
    console.log('✅ Storage upload complete');

    console.log('💾 Saving document metadata...');
    const { data: document, error: dbError } = await supabase
      .from('documents')
      .insert({
        user_id: user.id,
        filename: file.name,
        storage_path: storagePath,
        content: content,
      })
      .select()
      .single();

    if (dbError || !document) {
      console.error('❌ Database error:', dbError);
      await supabase.storage.from('documents').remove([storagePath]);
      return NextResponse.json({ error: 'Failed to save document metadata' }, { status: 500 });
    }
    console.log('✅ Document metadata saved');

    console.log('✂️  Chunking text...');
    const chunks = chunkText(content);
    console.log(`📦 Created ${chunks.length} chunks`);

    console.log('🤖 Generating embeddings (this may take a while)...');
    const chunksWithEmbeddings = [];
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      try {
        if (i % 10 === 0) {
          console.log(`  Processing chunk ${i + 1}/${chunks.length}...`);
        }
        const embedding = await generateEmbedding(chunk.content);
        chunksWithEmbeddings.push({
          document_id: document.id,
          content: chunk.content,
          chunk_index: chunk.chunk_index,
          start_char: chunk.start_char,
          end_char: chunk.end_char,
          embedding: embedding,
        });
      } catch (error) {
        console.error(`❌ Error generating embedding for chunk ${i}:`, error);
      }
    }
    console.log(`✅ Generated ${chunksWithEmbeddings.length}/${chunks.length} embeddings`);

    if (chunksWithEmbeddings.length === 0) {
      await supabase.from('documents').delete().eq('id', document.id);
      await supabase.storage.from('documents').remove([storagePath]);
      return NextResponse.json({ error: 'Failed to generate embeddings' }, { status: 500 });
    }

    const { error: chunksError } = await supabase.from('document_chunks').insert(chunksWithEmbeddings);

    if (chunksError) {
      console.error('Chunks error:', chunksError);
      await supabase.from('documents').delete().eq('id', document.id);
      await supabase.storage.from('documents').remove([storagePath]);
      return NextResponse.json({ error: 'Failed to save document chunks' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      document: {
        id: document.id,
        filename: document.filename,
        chunks: chunksWithEmbeddings.length,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
