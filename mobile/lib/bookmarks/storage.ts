import AsyncStorage from '@react-native-async-storage/async-storage';

const BOOKMARKS_KEY = 'hn-portal:bookmarks:v1';

export interface SavedStory {
  id: number;
  title: string;
  by?: string;
  url?: string;
  score?: number;
  descendants?: number;
  time: number;
  savedAt: number;
}

export async function getBookmarks(): Promise<SavedStory[]> {
  const raw = await AsyncStorage.getItem(BOOKMARKS_KEY);
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? (value as SavedStory[]) : [];
  } catch {
    return [];
  }
}

export async function saveBookmark(story: SavedStory): Promise<void> {
  const current = await getBookmarks();
  const next = [story, ...current.filter((item) => item.id !== story.id)];
  await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
}

export async function removeBookmark(id: number): Promise<void> {
  const current = await getBookmarks();
  await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(current.filter((item) => item.id !== id)));
}

export async function isBookmarked(id: number): Promise<boolean> {
  return (await getBookmarks()).some((item) => item.id === id);
}
