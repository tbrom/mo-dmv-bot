export class ChatError extends Error {}

const TIMEOUT_MS = 30_000;

/** Sends one question. Every failure rejects with a ChatError that is safe to show. */
export async function askAssistant(
  message: string,
  sessionId: string,
  signal: AbortSignal,
): Promise<string> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  let response: Response;

  try {
    response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, sessionId }),
      signal: AbortSignal.any([signal, timeout]),
    });
  } catch {
    throw new ChatError(
      timeout.aborted
        ? 'That took too long to answer.'
        : "We couldn't reach the assistant. Check your connection.",
    );
  }

  if (!response.ok) {
    throw new ChatError('The assistant is unavailable right now.');
  }

  const body: unknown = await response.json().catch(() => null);
  if (!isAnswer(body)) {
    throw new ChatError('The assistant sent an answer we could not read.');
  }
  return body.text;
}

function isAnswer(body: unknown): body is { text: string } {
  return (
    typeof body === 'object' &&
    body !== null &&
    'text' in body &&
    typeof body.text === 'string' &&
    body.text.length > 0
  );
}
