import type { BrandChunk } from '@/lib/types';

interface ContextPreviewProps {
  chunks: BrandChunk[];
}

// The "context trail" — makes retrieval visible instead of a black box.
// Each card is a chunk that was actually folded into the prompt, in the
// order it was retrieved, with its similarity score.
export default function ContextPreview({ chunks }: ContextPreviewProps) {
  if (chunks.length === 0) {
    return (
      <p className="text-xs text-ink-faint">No matching brand context was retrieved.</p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-signal">Context trail</p>
      <ol className="space-y-2">
        {chunks.map((chunk, i) => (
          <li
            key={chunk.id ?? i}
            className="rounded-lg border border-signal/30 bg-signal-soft px-3 py-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-ink-muted">{chunk.source}</span>
              {typeof chunk.similarity === 'number' && (
                <span className="rounded-full bg-signal/20 px-2 py-0.5 text-[11px] font-medium text-signal">
                  {(chunk.similarity * 100).toFixed(0)}% match
                </span>
              )}
            </div>
            <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{chunk.content}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
