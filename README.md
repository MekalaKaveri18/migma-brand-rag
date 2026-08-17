# Brand knowledge base + RAG for Migma

A "brand brain" layer that sits in front of [Migma](https://api.migma.ai)'s email
generation API: upload brand guidelines and past emails, and every generation
automatically retrieves the most relevant context and folds it into the prompt
before calling Migma — so outputs stay on-brand without repetitive prompting.

The demo page generates the **same campaign prompt twice** — once against
Migma alone, once with retrieved brand context — so the value of retrieval is
visible side by side, not just claimed.

## How it works

```
Brand documents ──▶ chunk ──▶ embed ──▶ Supabase (pgvector)
                                              │
Campaign prompt ──▶ embed ──▶ retrieve top-k ┘
                                              │
                              augmented prompt ──▶ Migma /v1/projects/emails/generate
```

- **Indexing** (`POST /api/brand`): splits an uploaded document into ~800-char
  chunks, embeds each with OpenAI's `text-embedding-3-small`, and stores the
  vectors in a Supabase Postgres table with `pgvector`.
- **Retrieval + generation** (`POST /api/generate`): embeds the campaign
  prompt, does a cosine-similarity search scoped to the brand
  (`match_brand_chunks` in `supabase/schema.sql`), builds an augmented prompt
  from the top matches, and calls Migma's real generation endpoint. The
  retrieved chunks are returned alongside the result, so the UI can show
  exactly what informed the output — the "context trail."

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create a Supabase project** (free tier is fine) and run the schema:
   - Open the SQL editor in your Supabase dashboard
   - Paste and run the contents of `supabase/schema.sql`

3. **Get API keys**
   - Supabase: Project Settings → API → `Project URL` and `service_role` key
   - OpenAI: an API key with access to the embeddings endpoint
   - Migma: [docs.migma.ai](https://docs.migma.ai) → dashboard → API keys, plus
     a `projectId` for the brand you want to demo (create one by importing a
     brand from a URL in the Migma dashboard)

4. **Configure environment**
   ```bash
   cp .env.example .env.local
   # fill in SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, OPENAI_API_KEY, MIGMA_API_KEY
   ```

5. **Run it**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000, index a couple of brand documents (a tone
   guide and a past email work well), then run a campaign prompt and compare.

## Stack

Next.js 14 (App Router, TypeScript) · Supabase Postgres + pgvector · OpenAI
embeddings · Migma REST API · Tailwind CSS
