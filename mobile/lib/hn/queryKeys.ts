import type { FeedKind, SearchParams } from './types';

export const hnKeys = {
  all: ['hn'] as const,
  feedIds: (kind: FeedKind) => ['hn', 'feed-ids', kind] as const,
  feed: (kind: FeedKind) => ['hn', 'feed', kind] as const,
  item: (id: number) => ['hn', 'item', id] as const,
  search: (params: SearchParams) => ['hn', 'search', params] as const,
};
