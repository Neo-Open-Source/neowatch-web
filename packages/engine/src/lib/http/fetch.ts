const RETRYABLE = new Set(["terminated", "ECONNRESET", "socket hang up", "fetch failed"]);

export interface FetchOptions {
  timeoutMs?: number;
  attempts?: number;
  fetcher?: { fetch(input: string, init?: RequestInit): Promise<Response> };
}

export async function fetchWithRetry(
  input: string,
  init: RequestInit = {},
  { timeoutMs = 20_000, attempts = 2, fetcher }: FetchOptions = {},
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const signal = AbortSignal.timeout(timeoutMs);
    try {
      const request = { ...init, signal: init.signal ?? signal };
      return await (fetcher ? fetcher.fetch(input, request) : fetch(input, request));
    } catch (error) {
      lastError = error;
      const message = error instanceof Error ? error.message : String(error);
      if (!RETRYABLE.has(message) || attempt === attempts - 1) throw error;
    }
  }

  throw lastError;
}
