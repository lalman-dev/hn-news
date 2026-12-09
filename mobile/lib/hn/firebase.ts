import { fetchJson } from './http';
import type { FeedKind, FeedPage, HNItem } from './types';

const BASE = 'https://hacker-news.firebaseio.com/v0';

const FEED_ENDPOINT: Record<FeedKind, string> = {
  top: 'topstories',
  new: 'newstories',
  best: 'beststories',
  ask: 'askstories',
  show: 'showstories',
  jobs: 'jobstories',
};

export const FEED_PAGE_SIZE = 30;

export function fetchFeedIds(kind: FeedKind, signal?: AbortSignal): Promise<number[]> {
  return fetchJson<number[]>(`${BASE}/${FEED_ENDPOINT[kind]}.json`, { signal });
}

/** Returns null for items the API reports as missing (null payload). */
export async function fetchItem(id: number, signal?: AbortSignal): Promise<HNItem | null> {
  return fetchJson<HNItem | null>(`${BASE}/item/${id}.json`, { signal });
}

/** Deleted and dead items are dropped from lists. */
export function isVisible(item: HNItem | null): item is HNItem {
  return item !== null && !item.deleted && !item.dead;
}

/**
 * Loads one page of a feed. `loadIds` and `loadItem` are injected so the query layer
 * can route them through the cache (ids shared across pages, items shared with detail views).
 */
export async function fetchFeedPage(
  offset: number,
  loadIds: () => Promise<number[]>,
  loadItem: (id: number) => Promise<HNItem | null>,
  pageSize = FEED_PAGE_SIZE,
): Promise<FeedPage> {
  const ids = await loadIds();
  const slice = ids.slice(offset, offset + pageSize);
  const items = (await Promise.all(slice.map(loadItem))).filter(isVisible);
  const next = offset + pageSize;
  return { items, nextOffset: next < ids.length ? next : undefined, total: ids.length };
}
