export type HNItemType = 'job' | 'story' | 'comment' | 'poll' | 'pollopt';

/** Item as returned by the official Firebase API (and normalized from Algolia hits). */
export interface HNItem {
  id: number;
  type: HNItemType;
  by?: string;
  /** Unix seconds. */
  time: number;
  title?: string;
  url?: string;
  /** HTML string. */
  text?: string;
  score?: number;
  /** Total comment count (stories/polls). */
  descendants?: number;
  /** Direct child ids (comments), in ranked order. */
  kids?: number[];
  parent?: number;
  poll?: number;
  parts?: number[];
  deleted?: boolean;
  dead?: boolean;
}

export type FeedKind = 'top' | 'new' | 'best' | 'ask' | 'show' | 'jobs';

export interface FeedPage {
  items: HNItem[];
  /** Offset to request next, or undefined when the feed is exhausted. */
  nextOffset: number | undefined;
  total: number;
}

export type SearchSort = 'relevance' | 'date';
export type SearchType = 'story' | 'comment' | 'ask_hn' | 'show_hn' | 'job';
export type SearchRange = 'all' | 'day' | 'week' | 'month' | 'year';

export interface SearchParams {
  query: string;
  sort: SearchSort;
  type: SearchType;
  range: SearchRange;
}

export interface SearchPage {
  items: HNItem[];
  page: number;
  nextPage: number | undefined;
  totalHits: number;
}
