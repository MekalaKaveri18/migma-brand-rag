const MIGMA_API_KEY = process.env.MIGMA_API_KEY;
const MIGMA_BASE_URL = 'https://api.migma.ai/v1';

export interface MigmaGenerateResult {
  conversationId: string;
  status: string;
  result?: {
    subject?: string;
    html?: string;
  };
}

interface GenerateEmailArgs {
  projectId: string;
  prompt: string;
  language?: string;
  purpose?: string;
}

/**
 * Calls POST /v1/projects/emails/generate, then polls the status endpoint
 * until the generation finishes. See https://docs.migma.ai for the full API.
 * This is the ONLY place brand context should already be baked into `prompt` —
 * this wrapper doesn't know or care whether RAG was used upstream.
 */
export async function generateEmail({
  projectId,
  prompt,
  language = 'en',
  purpose = 'promotional',
}: GenerateEmailArgs): Promise<MigmaGenerateResult> {
  if (!MIGMA_API_KEY) {
    throw new Error('Missing MIGMA_API_KEY. Copy .env.example to .env.local and fill it in.');
  }

  const startRes = await fetch(`${MIGMA_BASE_URL}/projects/emails/generate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${MIGMA_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ projectId, prompt, language, purpose }),
  });

  if (!startRes.ok) {
    const text = await startRes.text();
    throw new Error(`Migma generate request failed (${startRes.status}): ${text}`);
  }

  const started = await startRes.json();
  const conversationId = started.conversationId as string;

  const maxAttempts = 20;
  const delayMs = 1500;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const statusRes = await fetch(
      `${MIGMA_BASE_URL}/projects/emails/${conversationId}/status`,
      { headers: { Authorization: `Bearer ${MIGMA_API_KEY}` } }
    );

    if (!statusRes.ok) {
      const text = await statusRes.text();
      throw new Error(`Migma status check failed (${statusRes.status}): ${text}`);
    }

    const data = await statusRes.json();

    if (data.result || data.status === 'completed') {
      return { conversationId, status: data.status, result: data.result };
    }
    if (data.status === 'failed') {
      throw new Error(`Migma generation failed for conversation ${conversationId}`);
    }

    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  throw new Error(`Migma generation timed out for conversation ${conversationId}`);
}
