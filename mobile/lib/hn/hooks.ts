import {
  keepPreviousData,
  useInfiniteQuery,
  useQueries,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';

import { searchHN } from './algolia';
import { fetchFeedIds, fetchFeedPage, fetchItem } from './firebase';
import { hnKeys } from './queryKeys';
import type { FeedKind, HNItem, SearchParams } from './types';

const ITEM_STALE_MS = 5 * 60_000;
const IDS_STALE_MS = 60_000;

/** Cached item fetch, shared by feeds, detail screens and comment threads. */
function loadItem(client: QueryClient, id: number, signal?: AbortSignal) {
  return client.fetchQuery({
    queryKey: hnKeys.item(id),
    queryFn: ({ signal: s }) => fetchItem(id, s ?? signal),
    staleTime: ITEM_STALE_MS,
  });
}

/**
 * Paginated feed. Ids are fetched once and cached, so every page slices the same list.
 * Use `refresh` for pull-to-refresh: it re-fetches ids, then reloads loaded pages
 * (individual items are served from cache unless stale).
 */
export function useStoryFeed(kind: FeedKind) {
  const client = useQueryClient();

  const query = useInfiniteQuery({
    queryKey: hnKeys.feed(kind),
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) =>
      fetchFeedPage(
        pageParam,
        () =>
          client.fetchQuery({
            queryKey: hnKeys.feedIds(kind),
            queryFn: ({ signal: s }) => fetchFeedIds(kind, s ?? signal),
            staleTime: IDS_STALE_MS,
          }),
        (id) => loadItem(client, id, signal),
      ),
    getNextPageParam: (last) => last.nextOffset,
  });

  const [isRefreshing, setIsRefreshing] = useState(false);
  const { refetch } = query;
  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await client.invalidateQueries({ queryKey: hnKeys.feedIds(kind), refetchType: 'none' });
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [client, kind, refetch]);

  const items = query.data?.pages.flatMap((p) => p.items) ?? [];
  return { ...query, items, refresh, isRefreshing };
}

export function useItem(id: number | undefined) {
  const client = useQueryClient();
  return useQuery({
    queryKey: hnKeys.item(id ?? -1),
    queryFn: ({ signal }) => loadItem(client, id as number, signal),
    enabled: id !== undefined,
    staleTime: ITEM_STALE_MS,
  });
}

/** Batch-load child items (e.g. a comment's `kids`) lazily, in order. */
export function useItems(ids: readonly number[] | undefined, enabled = true) {
  return useQueries({
    queries: (ids ?? []).map((id) => ({
      queryKey: hnKeys.item(id),
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchItem(id, signal),
      staleTime: ITEM_STALE_MS,
      enabled,
    })),
  });
}

export const MIN_SEARCH_LENGTH = 2;

export function useSearch(params: SearchParams) {
  const enabled = params.query.trim().length >= MIN_SEARCH_LENGTH;
  const query = useInfiniteQuery({
    queryKey: hnKeys.search(params),
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => searchHN(params, pageParam, signal),
    getNextPageParam: (last) => last.nextPage,
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 2 * 60_000,
  });
  const items: HNItem[] = query.data?.pages.flatMap((p) => p.items) ?? [];
  return { ...query, items, enabled };
}

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}
