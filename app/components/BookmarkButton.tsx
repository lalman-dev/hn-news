"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";

export type BookmarkStory = {
  id: string;
  title: string;
  url?: string;
  points?: number;
  author?: string;
  num_comments?: number;
  savedAt: number;
};

const STORAGE_KEY = "hn-portal:bookmarks:v1";

function readBookmarks(): BookmarkStory[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as BookmarkStory[]) : [];
  } catch {
    return [];
  }
}

export default function BookmarkButton({ story, compact = false }: { story: Omit<BookmarkStory, "savedAt">; compact?: boolean }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setSaved(readBookmarks().some((item) => item.id === story.id));
  }, [story.id]);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    const current = readBookmarks();
    const next = saved
      ? current.filter((item) => item.id !== story.id)
      : [{ ...story, savedAt: Date.now() }, ...current.filter((item) => item.id !== story.id)];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSaved(!saved);
    window.dispatchEvent(new CustomEvent("hn-bookmarks-change"));
  }

  return (
    <button type="button" onClick={toggle} className="bookmark-button" aria-label={saved ? "Remove saved story" : "Save story"} aria-pressed={saved} title={saved ? "Remove saved story" : "Save story"}>
      {saved ? <BookmarkCheck size={compact ? 14 : 16} /> : <Bookmark size={compact ? 14 : 16} />}
      {!compact && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}

export { STORAGE_KEY, readBookmarks };
