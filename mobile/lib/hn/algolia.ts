import { fetchJson } from './http';
import type { HNItem, HNItemType, SearchPage, SearchParams, SearchRange } from './types';

const BASE = 'https://hn.algolia.com/api/v1';
export const SEARCH_PAGE_SIZE = 20;

interface AlgoliaHit {
  objectID: string;
  title?: string | null;
  url?: string | null;
  author?: string | null;
  points?: number | null;
  num_comments?: number | null;
  created_at_i: number;
  story_text?: string | null;
  comment_text?: string | null;
  parent_id?: number | null;
  _tags?: string[];
}

interface AlgoliaResponse {
  hits: AlgoliaHit[];
  page: number;
  nbPages: number;
  nbHits: number;
}

const RANGE_SECONDS: Record<Exclude<SearchRange, 'all'>, number> = {
  day: 86_400,
  week: 7 * 86_400,
  month: 30 * 86_400,
  year: 365 * 86_400,
};

export function buildSearchUrl(params: SearchParams, page: number, nowSeconds: number): string {
  const q = new URLSearchParams({
    query: params.query.trim(),
    tags: params.type,
    page: String(page),
    hitsPerPage: String(SEARCH_PAGE_SIZE),
  });
  if (params.range !== 'all') {
    q.set('numericFilters', `created_at_i>${nowSeconds - RANGE_SECONDS[params.range]}`);
  }
  const endpoint = params.sort === 'date' ? 'search_by_date' : 'search';
  return `${BASE}/${endpoint}?${q.toString()}`;
}

function hitType(hit: AlgoliaHit): HNItemType {
  const tags = hit._tags ?? [];
  if (tags.includes('comment')) return 'comment';
  if (tags.includes('job')) return 'job';
  if (tags.includes('poll')) return 'poll';
  return 'story';
}

/** Normalizes an Algolia hit to the same shape the Firebase API returns. */
export function hitToItem(hit: AlgoliaHit): HNItem {
  const type = hitType(hit);
  return {
    id: Number(hit.objectID),
    type,
    by: hit.author ?? undefined,
    time: hit.created_at_i,
    title: hit.title ?? undefined,
    url: hit.url ?? undefined,
    text: (type === 'comment' ? hit.comment_text : hit.story_text) ?? undefined,
    score: hit.points ?? undefined,
    descendants: hit.num_comments ?? undefined,
    parent: hit.parent_id ?? undefined,
  };
}

export async function searchHN(
  params: SearchParams,
  page: number,
  signal?: AbortSignal,
): Promise<SearchPage> {
  const url = buildSearchUrl(params, page, Math.floor(Date.now() / 1000));
  const res = await fetchJson<AlgoliaResponse>(url, { signal });
  return {
    items: res.hits.map(hitToItem),
    page: res.page,
    nextPage: res.page + 1 < res.nbPages ? res.page + 1 : undefined,
    totalHits: res.nbHits,
  };
}
