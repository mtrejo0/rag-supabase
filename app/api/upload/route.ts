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

    const storagePath = `${user.id}/${Date.now()}_${file.name}`;

    const { error: storageError } = await supabase.storage
      .from('documents')
      .upload(storagePath, file);

    if (storageError) {
      console.error('Storage error:', storageError);
      return NextResponse.json({ error: 'Failed to upload file to storage' }, { status: 500 });
    }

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
      console.error('Database error:', dbError);
      await supabase.storage.from('documents').remove([storagePath]);
      return NextResponse.json({ error: 'Failed to save document metadata' }, { status: 500 });
    }

    const chunks = chunkText(content);

    const chunksWithEmbeddings = [];
    for (const chunk of chunks) {
      try {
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
        console.error('Error generating embedding:', error);
      }
    }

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
