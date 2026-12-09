import { QueryClient } from '@tanstack/react-query';

import { shouldRetry } from '@/lib/hn/http';

export const CACHE_MAX_AGE_MS = 24 * 60 * 60_000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60_000,
      // Must be >= persistence maxAge, otherwise restored entries are garbage-collected.
      gcTime: CACHE_MAX_AGE_MS,
      retry: shouldRetry,
    },
  },
});
