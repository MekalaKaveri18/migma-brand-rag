'use client';

import { useState } from 'react';
import BrandUpload from '@/components/BrandUpload';
import KnowledgeBase from '@/components/KnowledgeBase';
import CampaignForm from '@/components/CampaignForm';
import ComparisonView from '@/components/ComparisonView';
import type { GenerateResponseBody } from '@/lib/types';

const BRAND_ID = 'demo-brand';
const DEFAULT_PROJECT_ID = process.env.NEXT_PUBLIC_DEFAULT_MIGMA_PROJECT_ID ?? 'proj_demo';

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [without, setWithout] = useState<GenerateResponseBody | null>(null);
  const [withRag, setWithRag] = useState<GenerateResponseBody | null>(null);

  async function runGenerate({ prompt, projectId }: { prompt: string; projectId: string }) {
    setLoading(true);
    setError(null);
    setWithout(null);
    setWithRag(null);

    try {
      const call = (useRag: boolean) =>
        fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ brandId: BRAND_ID, projectId, prompt, useRag }),
        }).then(async (res) => {
          const data = await res.json();
          if (!res.ok) throw new Error(data.error ?? 'Generation failed');
          return data as GenerateResponseBody;
        });

      const [plain, augmented] = await Promise.all([call(false), call(true)]);
      setWithout(plain);
      setWithRag(augmented);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-wide text-signal">Brand knowledge base + RAG</p>
        <h1 className="mt-2 font-display text-3xl font-medium text-ink">
          On-brand emails, backed by a brand that actually remembers itself
        </h1>
        <p className="mt-3 text-sm text-ink-muted">
          Index your brand guidelines and past emails, then generate the same campaign with and
          without retrieved context to see what the knowledge base actually buys you.
        </p>
      </header>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <BrandUpload brandId={BRAND_ID} onIndexed={() => setRefreshKey((k) => k + 1)} />
        <KnowledgeBase brandId={BRAND_ID} refreshKey={refreshKey} />
      </section>

      <section className="mt-6">
        <CampaignForm defaultProjectId={DEFAULT_PROJECT_ID} loading={loading} onGenerate={runGenerate} />
      </section>

      {error && (
        <p className="mt-6 rounded-lg border border-red-900/40 bg-red-950/30 px-4 py-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {(loading || without || withRag) && (
        <section className="mt-6">
          <ComparisonView without={without} withRag={withRag} loading={loading} />
        </section>
      )}
    </main>
  );
}
