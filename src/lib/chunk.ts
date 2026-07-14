interface ChunkOptions {
  maxChars?: number;
  overlapChars?: number;
}

/**
 * Splits text into chunks small enough to embed well and retrieve precisely.
 * Folds whole paragraphs together up to maxChars; a paragraph longer than
 * maxChars gets hard-wrapped with a small overlap so a sentence split across
 * a boundary doesn't lose context on either side.
 */
export function chunkText(
  text: string,
  { maxChars = 800, overlapChars = 120 }: ChunkOptions = {}
): string[] {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    const candidate = current ? `${current}\n\n${para}` : para;

    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }

    if (current) {
      chunks.push(current);
      current = '';
    }

    if (para.length <= maxChars) {
      current = para;
    } else {
      for (let i = 0; i < para.length; i += maxChars - overlapChars) {
        chunks.push(para.slice(i, i + maxChars));
      }
    }
  }

  if (current) chunks.push(current);
  return chunks;
}
