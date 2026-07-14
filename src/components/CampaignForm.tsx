'use client';

import { useState } from 'react';

interface CampaignFormProps {
  defaultProjectId: string;
  loading: boolean;
  onGenerate: (args: { prompt: string; projectId: string }) => void;
}

export default function CampaignForm({ defaultProjectId, loading, onGenerate }: CampaignFormProps) {
  const [prompt, setPrompt] = useState(
    'Create a summer sale announcement with 30% off, highlighting our new collection.'
  );
  const [projectId, setProjectId] = useState(defaultProjectId);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || !projectId.trim()) return;
    onGenerate({ prompt, projectId });
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-card border border-border bg-base-raised p-5">
      <h2 className="font-display text-base font-medium text-ink">Campaign prompt</h2>
      <p className="mt-1 text-sm text-ink-muted">
        The same prompt runs twice — once against Migma alone, once with retrieved brand context folded in.
      </p>

      <label className="mt-4 block text-xs font-medium text-ink-muted" htmlFor="projectId">
        Migma project ID
      </label>
      <input
        id="projectId"
        value={projectId}
        onChange={(e) => setProjectId(e.target.value)}
        placeholder="proj_abc123"
        className="mt-1 w-full rounded-lg border border-border bg-base px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-faint focus:border-signal"
      />

      <label className="mt-4 block text-xs font-medium text-ink-muted" htmlFor="prompt">
        Prompt
      </label>
      <textarea
        id="prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        className="mt-1 w-full resize-y rounded-lg border border-border bg-base px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-signal"
      />

      <button
        type="submit"
        disabled={loading}
        className="mt-4 w-full rounded-lg bg-match px-4 py-2 text-sm font-medium text-base transition hover:bg-match/90 disabled:opacity-50"
      >
        {loading ? 'Generating…' : 'Generate comparison'}
      </button>
    </form>
  );
}
