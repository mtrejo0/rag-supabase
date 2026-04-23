import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateEmbedding } from '@/lib/openai';
import { chunkText } from '@/lib/chunking';

export async function POST(request: NextRequest) {
  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      const sendProgress = (message: string, data?: any) => {
        const text = `data: ${JSON.stringify({ message, ...data })}\n\n`;
        controller.enqueue(encoder.encode(text));
      };

      try {
        const supabase = await createClient();

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          sendProgress('error', { error: 'Unauthorized' });
          controller.close();
          return;
        }

        // Check daily upload limit
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const { data: todayDocuments, error: countError } = await supabase
          .from('documents')
          .select('id', { count: 'exact', head: false })
          .eq('user_id', user.id)
          .gte('created_at', today.toISOString());

        if (countError) {
          console.error('Error checking document count:', countError);
        }

        const uploadCount = todayDocuments?.length || 0;
        const dailyLimit = 2;

        if (uploadCount >= dailyLimit) {
          sendProgress('error', { 
            error: `You have hit your document limit. You can upload ${dailyLimit} documents per day. Try again tomorrow!`,
            limitReached: true
          });
          controller.close();
          return;
        }

        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
          sendProgress('error', { error: 'No file provided' });
          controller.close();
          return;
        }

        if (!file.name.endsWith('.txt')) {
          sendProgress('error', { error: 'Only .txt files are supported' });
          controller.close();
          return;
        }

        const MAX_SIZE = 10 * 1024 * 1024;
        if (file.size > MAX_SIZE) {
          sendProgress('error', { error: 'File too large (max 10MB)' });
          controller.close();
          return;
        }

        sendProgress('Reading file...', { step: 1, total: 5 });
        const content = await file.text();

        if (!content.trim()) {
          sendProgress('error', { error: 'File is empty' });
          controller.close();
          return;
        }

        sendProgress('Uploading to storage...', { step: 2, total: 5 });
        const storagePath = `${user.id}/${Date.now()}_${file.name}`;

        const { error: storageError } = await supabase.storage
          .from('documents')
          .upload(storagePath, file);

        if (storageError) {
          console.error('Storage error:', storageError);
          sendProgress('error', { error: 'Failed to upload file to storage' });
          controller.close();
          return;
        }

        sendProgress('Saving document metadata...', { step: 3, total: 5 });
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
          sendProgress('error', { error: 'Failed to save document metadata' });
          controller.close();
          return;
        }

        sendProgress('Chunking text...', { step: 4, total: 5 });
        const chunks = chunkText(content);
        sendProgress(`Created ${chunks.length} chunks`, { chunksTotal: chunks.length });

        sendProgress('Generating embeddings...', { step: 5, total: 5, chunksTotal: chunks.length });
        const chunksWithEmbeddings = [];
        
        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i];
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
            
            // Send progress update every 5 chunks or on last chunk
            if ((i + 1) % 5 === 0 || i === chunks.length - 1) {
              const percent = Math.round(((i + 1) / chunks.length) * 100);
              sendProgress(`Processing embeddings... ${i + 1}/${chunks.length}`, {
                chunksProcessed: i + 1,
                chunksTotal: chunks.length,
                percent
              });
            }
          } catch (error) {
            console.error('Error generating embedding:', error);
            sendProgress(`Warning: Failed to generate embedding for chunk ${i + 1}`);
          }
        }

        if (chunksWithEmbeddings.length === 0) {
          await supabase.from('documents').delete().eq('id', document.id);
          await supabase.storage.from('documents').remove([storagePath]);
          sendProgress('error', { error: 'Failed to generate embeddings' });
          controller.close();
          return;
        }

        sendProgress('Saving embeddings to database...');
        const { error: chunksError } = await supabase.from('document_chunks').insert(chunksWithEmbeddings);

        if (chunksError) {
          console.error('Chunks error:', chunksError);
          await supabase.from('documents').delete().eq('id', document.id);
          await supabase.storage.from('documents').remove([storagePath]);
          sendProgress('error', { error: 'Failed to save document chunks' });
          controller.close();
          return;
        }

        sendProgress('complete', {
          document: {
            id: document.id,
            filename: document.filename,
            chunks: chunksWithEmbeddings.length,
          },
        });

        controller.close();
      } catch (error) {
        console.error('Upload error:', error);
        sendProgress('error', { error: 'Internal server error' });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
