import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { embedText } from '@/lib/openai';
import { generateEmail } from '@/lib/migma';
import type { BrandChunk, GenerateRequestBody } from '@/lib/types';

function buildAugmentedPrompt(prompt: string, retrieved: BrandChunk[]): string {
  if (retrieved.length === 0) return prompt;

  const context = retrieved
    .map((c, i) => `[${i + 1}] (${c.source}) ${c.content}`)
    .join('\n\n');

  return [
    'Use the following brand context to match voice, tone, and style exactly.',
    'Brand context:',
    context,
    '',
    `Campaign request: ${prompt}`,
  ].join('\n');
}

// POST /api/generate — the RAG pipeline's runtime half. If useRag is true,
// embeds the prompt, retrieves the closest brand chunks from Supabase, and
// folds them into the prompt sent to Migma. Always returns which chunks (if
// any) were retrieved, so the UI can show the "context trail" behind the
// generated email rather than a black box.
export async function POST(req: NextRequest) {
  try {
    const body: GenerateRequestBody = await req.json();
    const { brandId, projectId, prompt, useRag, topK = 6 } = body;

    if (!brandId || !projectId || !prompt) {
      return NextResponse.json(
        { error: 'brandId, projectId, and prompt are required' },
        { status: 400 }
      );
    }

    let retrieved: BrandChunk[] = [];

    if (useRag) {
      const [queryEmbedding] = await embedText(prompt);

      const { data, error } = await supabase.rpc('match_brand_chunks', {
        query_embedding: queryEmbedding,
        match_brand_id: brandId,
        match_count: topK,
      });

      if (error) throw error;
      retrieved = (data ?? []) as BrandChunk[];
    }

    const finalPrompt = buildAugmentedPrompt(prompt, retrieved);
    const result = await generateEmail({ projectId, prompt: finalPrompt });

    return NextResponse.json({ useRag, retrieved, finalPrompt, result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('POST /api/generate failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
