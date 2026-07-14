const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const EMBEDDING_MODEL = 'text-embedding-3-small';

/**
 * Embeds one or more strings with the same model used to index the brand
 * knowledge base, so query vectors and stored vectors live in the same space.
 * Returns embeddings in the same order as the input.
 */
export async function embedText(input: string | string[]): Promise<number[][]> {
  if (!OPENAI_API_KEY) {
    throw new Error('Missing OPENAI_API_KEY. Copy .env.example to .env.local and fill it in.');
  }

  const res = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model: EMBEDDING_MODEL, input }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI embeddings request failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.data
    .sort((a: { index: number }, b: { index: number }) => a.index - b.index)
    .map((d: { embedding: number[] }) => d.embedding);
}
