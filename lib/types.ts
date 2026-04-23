export interface Document {
  id: string;
  user_id: string;
  filename: string;
  storage_path: string;
  content: string;
  created_at: string;
}

export interface DocumentChunk {
  id: string;
  document_id: string;
  content: string;
  chunk_index: number;
  start_char: number;
  end_char: number;
  embedding: number[] | null;
  created_at: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: SourceReference[];
}

export interface SourceReference {
  document_id: string;
  filename: string;
  chunk_index: number;
  start_char: number;
  end_char: number;
  content: string;
  similarity: number;
}

export interface ChunkWithMetadata {
  content: string;
  chunk_index: number;
  start_char: number;
  end_char: number;
}
