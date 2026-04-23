import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateEmbedding, generateChatCompletion } from '@/lib/openai';
import { SourceReference } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { query } = await request.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const queryEmbedding = await generateEmbedding(query);

    const { data: chunks, error: searchError } = await supabase.rpc('match_document_chunks', {
      query_embedding: queryEmbedding,
      match_threshold: 0.5,
      match_count: 3,
      user_id_param: user.id,
    });

    if (searchError) {
      console.error('Search error:', searchError);
      return NextResponse.json({ error: 'Failed to search documents' }, { status: 500 });
    }

    if (!chunks || chunks.length === 0) {
      return NextResponse.json({
        response: "I couldn't find any relevant information in your documents to answer this question.",
        sources: [],
      });
    }

    const context = chunks.map((chunk: any, index: number) => `[${index + 1}] ${chunk.content}`).join('\n\n');

    const systemPrompt = `You are a helpful assistant that answers questions based on the provided document excerpts. 
Always cite your sources by referencing the document numbers [1], [2], [3] in your response.
If the information isn't in the provided excerpts, say so.`;

    const userPrompt = `Context from documents:\n\n${context}\n\nQuestion: ${query}\n\nPlease answer the question based on the context provided above.`;

    const response = await generateChatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    const sources: SourceReference[] = chunks.map((chunk: any) => ({
      document_id: chunk.document_id,
      filename: chunk.filename,
      chunk_index: chunk.chunk_index,
      start_char: chunk.start_char,
      end_char: chunk.end_char,
      content: chunk.content,
      similarity: chunk.similarity,
    }));

    return NextResponse.json({
      response,
      sources,
    });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
