import { ChunkWithMetadata } from './types';

export function chunkText(text: string, chunkSize: number = 500, overlap: number = 50): ChunkWithMetadata[] {
  const chunks: ChunkWithMetadata[] = [];
  let startChar = 0;
  let chunkIndex = 0;

  while (startChar < text.length) {
    const endChar = Math.min(startChar + chunkSize, text.length);
    const content = text.slice(startChar, endChar);

    chunks.push({
      content,
      chunk_index: chunkIndex,
      start_char: startChar,
      end_char: endChar,
    });

    chunkIndex++;
    startChar = endChar - overlap;

    if (startChar >= text.length) break;
  }

  return chunks;
}
