import { ChunkWithMetadata } from './types';

export function chunkText(text: string, chunkSize: number = 500, overlap: number = 50): ChunkWithMetadata[] {
  const chunks: ChunkWithMetadata[] = [];
  let startChar = 0;
  let chunkIndex = 0;

  // Prevent infinite loops
  const maxChunks = Math.ceil(text.length / (chunkSize - overlap)) + 10;

  while (startChar < text.length && chunkIndex < maxChunks) {
    const endChar = Math.min(startChar + chunkSize, text.length);
    const content = text.slice(startChar, endChar);

    chunks.push({
      content,
      chunk_index: chunkIndex,
      start_char: startChar,
      end_char: endChar,
    });

    chunkIndex++;
    
    // Move forward by chunkSize - overlap
    startChar = startChar + chunkSize - overlap;
    
    // If we're at or past the end, stop
    if (startChar >= text.length) break;
  }

  return chunks;
}
