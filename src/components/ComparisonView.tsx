import type { GenerateResponseBody } from '@/lib/types';
import ContextPreview from './ContextPreview';

interface ComparisonViewProps {
  without: GenerateResponseBody | null;
  withRag: GenerateResponseBody | null;
  loading: boolean;
}

function EmailPreview({ html, subject }: { html?: string; subject?: string }) {
  if (!html) {
    return <p className="p-4 text-sm text-ink-faint">No output yet.</p>;
  }
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      {subject && (
        <div className="border-b border-border bg-base px-3 py-2 text-xs text-ink-muted">
          <span className="text-ink-faint">Subject: </span>
          {subject}
        </div>
      )}
      <iframe title="Generated email preview" srcDoc={html} className="h-96 w-full bg-white" />
    </div>
  );
}

function ResultCard({
  label,
  accent,
  result,
  showTrail,
  loading,
}: {
  label: string;
  accent: 'gray' | 'signal';
  result: GenerateResponseBody | null;
  showTrail: boolean;
  loading: boolean;
}) {
  return (
    <div className="rounded-card border border-border bg-base-raised p-5">
      <div className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${accent === 'signal' ? 'bg-signal' : 'bg-ink-faint'}`}
        />
        <h3 className="font-display text-sm font-medium text-ink">{label}</h3>
      </div>

      <div className="mt-3">
        {loading ? (
          <p className="text-sm text-ink-muted">Generating…</p>
        ) : (
          <EmailPreview html={result?.result.result?.html} subject={result?.result.result?.subject} />
        )}
      </div>

      {showTrail && result && (
        <div className="mt-4">
          <ContextPreview chunks={result.retrieved} />
        </div>
      )}
    </div>
  );
}

export default function ComparisonView({ without, withRag, loading }: ComparisonViewProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <ResultCard label="Without brand context" accent="gray" result={without} showTrail={false} loading={loading} />
      <ResultCard label="With retrieved brand context" accent="signal" result={withRag} showTrail loading={loading} />
    </div>
  );
}
