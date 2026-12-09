export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, url: string) {
    super(`HTTP ${status} for ${url}`);
    this.status = status;
    this.name = 'HttpError';
  }
}

export class TimeoutError extends Error {
  constructor(url: string) {
    super(`Request timed out: ${url}`);
    this.name = 'TimeoutError';
  }
}

export class NetworkError extends Error {
  constructor(url: string, options?: { cause?: unknown }) {
    super(`Network request failed: ${url}`, options);
    this.name = 'NetworkError';
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

interface FetchJsonOptions {
  /** Caller cancellation (TanStack Query passes its signal here). */
  signal?: AbortSignal;
  timeoutMs?: number;
}

export async function fetchJson<T>(
  url: string,
  { signal, timeoutMs = 15_000 }: FetchJsonOptions = {},
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener('abort', onAbort);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new HttpError(res.status, url);
    return (await res.json()) as T;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (timedOut) throw new TimeoutError(url);
    if (isAbortError(error)) throw error;
    throw new NetworkError(url, { cause: error });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

/** Retry policy: transient failures only, never cancellations or client errors. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 2 || isAbortError(error)) return false;
  if (error instanceof HttpError) {
    return error.status >= 500 || error.status === 408 || error.status === 429;
  }
  return true;
}

export function describeError(error: unknown): string {
  if (error instanceof TimeoutError) return 'The request timed out. Please try again.';
  if (error instanceof NetworkError) return "You appear to be offline or Hacker News can't be reached.";
  if (error instanceof HttpError) return `Hacker News returned an error (${error.status}).`;
  return 'Something went wrong. Please try again.';
}
