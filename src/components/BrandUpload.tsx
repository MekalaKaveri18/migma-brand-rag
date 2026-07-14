'use client';

import { useState } from 'react';

interface BrandUploadProps {
  brandId: string;
  onIndexed: () => void;
}

export default function BrandUpload({ brandId, onIndexed }: BrandUploadProps) {
  const [source, setSource] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!source.trim() || !content.trim()) return;

    setStatus('saving');
    setMessage(null);

    try {
      const res = await fetch('/api/brand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandId, source, content }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? 'Upload failed');

      setMessage(`Indexed ${data.inserted} chunk${data.inserted === 1 ? '' : 's'} from "${source}"`);
      setSource('');
      setContent('');
      onIndexed();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Upload failed');
      setStatus('error');
      return;
    }

    setStatus('idle');
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-card border border-border bg-base-raised p-5">
      <h2 className="font-display text-base font-medium text-ink">Add to knowledge base</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Paste a style guide, tone doc, or a past email worth learning from.
      </p>

      <label className="mt-4 block text-xs font-medium text-ink-muted" htmlFor="source">
        Source name
      </label>
      <input
        id="source"
        value={source}
        onChange={(e) => setSource(e.target.value)}
        placeholder="tone-guide.md"
        className="mt-1 w-full rounded-lg border border-border bg-base px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-signal"
      />

      <label className="mt-4 block text-xs font-medium text-ink-muted" htmlFor="content">
        Content
      </label>
      <textarea
        id="content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={6}
        placeholder="Our voice is warm but never twee. We write like a knowledgeable friend, not a hype machine..."
        className="mt-1 w-full resize-y rounded-lg border border-border bg-base px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-signal"
      />

      <button
        type="submit"
        disabled={status === 'saving'}
        className="mt-4 rounded-lg bg-signal px-4 py-2 text-sm font-medium text-white transition hover:bg-signal/90 disabled:opacity-50"
      >
        {status === 'saving' ? 'Indexing…' : 'Index document'}
      </button>

      {message && (
        <p className={`mt-3 text-xs ${status === 'error' ? 'text-red-400' : 'text-ink-muted'}`}>
          {message}
        </p>
      )}
    </form>
  );
}
