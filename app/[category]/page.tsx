import CategoryClient from "./CategoryClient";
import { fetchHN } from "../lib/hnApi";

type Story = {
  objectID: string;
  title: string;
  url?: string;
  points?: number;
  author?: string;
  num_comments?: number;
};

type HNResponse<T> = {
  hits: T[];
};

type Props = {
  params: Promise<{ category: string }>;
};

export const revalidate = 60;

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;

  const feedConfig: Record<string, { endpoint: string; tags: string }> = {
    top: { endpoint: "search", tags: "front_page" },
    new: { endpoint: "search_by_date", tags: "story" },
    best: { endpoint: "search", tags: "story" },
    ask: { endpoint: "search", tags: "ask_hn" },
    show: { endpoint: "search", tags: "show_hn" },
    jobs: { endpoint: "search", tags: "job" },
  };
  const feed = feedConfig[category.toLowerCase()];
  if (!feed) {
    return <CategoryClient category={category} results={[]} />;
  }
  const queryParams = new URLSearchParams({
    tags: feed.tags,
    hitsPerPage: "30",
  });

  const res = await fetchHN<HNResponse<Story>>(
    `https://hn.algolia.com/api/v1/${feed.endpoint}?${queryParams.toString()}`,
  );

  if (!res?.hits) {
    throw new Error(`Failed to load ${category} news`);
  }
  if (!category) {
    throw new Error("Category is missing");
  }

  return <CategoryClient category={category} results={res.hits} />;
}
