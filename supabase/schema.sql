-- Run this in the Supabase SQL editor (or `supabase db push`) before first use.

create extension if not exists vector;

create table if not exists brand_chunks (
  id uuid primary key default gen_random_uuid(),
  brand_id text not null,
  source text not null,        -- e.g. "tone-guide.pdf" or "top-email-2026-03.html"
  content text not null,
  embedding vector(1536),      -- text-embedding-3-small dimension
  created_at timestamptz not null default now()
);

create index if not exists brand_chunks_brand_id_idx
  on brand_chunks (brand_id);

create index if not exists brand_chunks_embedding_idx
  on brand_chunks using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- Cosine-similarity search scoped to a single brand, called from the
-- generate API route via supabase.rpc('match_brand_chunks', ...).
create or replace function match_brand_chunks (
  query_embedding vector(1536),
  match_brand_id text,
  match_count int default 6
)
returns table (
  id uuid,
  source text,
  content text,
  similarity float
)
language sql stable
as $$
  select
    id,
    source,
    content,
    1 - (embedding <=> query_embedding) as similarity
  from brand_chunks
  where brand_id = match_brand_id
  order by embedding <=> query_embedding
  limit match_count;
$$;
