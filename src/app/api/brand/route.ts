import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { embedText } from '@/lib/openai';
import { chunkText } from '@/lib/chunk';
import type { BrandSource } from '@/lib/types';

// POST /api/brand — ingest one document into a brand's knowledge base:
// chunk it, embed each chunk, store the vectors in Supabase.
export async function POST(req: NextRequest) {
  try {
    const { brandId, source, content } = await req.json();

    if (!brandId || !source || !content) {
      return NextResponse.json(
        { error: 'brandId, source, and content are required' },
        { status: 400 }
      );
    }

    const chunks = chunkText(content);
    if (chunks.length === 0) {
      return NextResponse.json({ error: 'No content to index' }, { status: 400 });
    }

    const embeddings = await embedText(chunks);

    const rows = chunks.map((chunk, i) => ({
      brand_id: brandId,
      source,
      content: chunk,
      embedding: embeddings[i],
    }));

    const { error } = await supabase.from('brand_chunks').insert(rows);
    if (error) throw error;

    return NextResponse.json({ inserted: rows.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('POST /api/brand failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// GET /api/brand?brandId=... — list indexed sources for a brand, so the UI
// can show what's currently in the knowledge base.
export async function GET(req: NextRequest) {
  const brandId = req.nextUrl.searchParams.get('brandId');
  if (!brandId) {
    return NextResponse.json({ error: 'brandId query param is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('brand_chunks')
    .select('source')
    .eq('brand_id', brandId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const counts = new Map<string, number>();
  for (const row of data) {
    counts.set(row.source, (counts.get(row.source) ?? 0) + 1);
  }

  const sources: BrandSource[] = Array.from(counts, ([source, chunkCount]) => ({
    source,
    chunkCount,
  }));

  return NextResponse.json({ sources });
}
