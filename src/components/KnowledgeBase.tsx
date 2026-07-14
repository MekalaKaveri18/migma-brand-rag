'use client';

import { useEffect, useState } from 'react';
import type { BrandSource } from '@/lib/types';

interface KnowledgeBaseProps {
  brandId: string;
  refreshKey: number;
}

export default function KnowledgeBase({ brandId, refreshKey }: KnowledgeBaseProps) {
  const [sources, setSources] = useState<BrandSource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(`/api/brand?brandId=${encodeURIComponent(brandId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setSources(data.sources ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [brandId, refreshKey]);

  const totalChunks = sources.reduce((sum, s) => sum + s.chunkCount, 0);

  return (
    <div className="rounded-card border border-border bg-base-raised p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-base font-medium text-ink">Knowledge base</h2>
        <span className="text-xs text-ink-faint">{totalChunks} chunks</span>
      </div>

      {loading ? (
        <p className="mt-3 text-sm text-ink-muted">Loading…</p>
      ) : sources.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">
          Nothing indexed yet. Add a document on the left to get started.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {sources.map((s) => (
            <li
              key={s.source}
              className="flex items-center justify-between rounded-lg border border-border bg-base px-3 py-2 text-sm"
            >
              <span className="truncate text-ink">{s.source}</span>
              <span className="ml-3 shrink-0 text-xs text-ink-faint">
                {s.chunkCount} chunk{s.chunkCount === 1 ? '' : 's'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
