"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bookmark, MessageSquare, Flame, Trash2 } from "lucide-react";
import { readBookmarks, STORAGE_KEY, type BookmarkStory } from "../components/BookmarkButton";

export default function SavedPage() {
  const [stories, setStories] = useState<BookmarkStory[]>([]);
  const refresh = useCallback(() => setStories(readBookmarks()), []);
  useEffect(() => {
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("hn-bookmarks-change", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("hn-bookmarks-change", refresh);
    };
  }, [refresh]);

  function remove(id: string) {
    const next = stories.filter((story) => story.id !== id);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setStories(next);
    window.dispatchEvent(new CustomEvent("hn-bookmarks-change"));
  }

  return <main id="main-content" className="page">
    <div className="page-header"><div><p className="page-eyebrow"><Bookmark size={11} /> YOUR READING LIST</p><h1 className="page-title">SAVED<br />STORIES</h1></div><div className="page-count"><span style={{ color: "var(--signal)" }}>{stories.length}</span><div>saved</div></div></div>
    {stories.length === 0 ? <div className="saved-empty"><Bookmark size={24} /><h2>No saved stories yet</h2><p>Use the bookmark icon on any story to keep it here for later. Your list stays in this browser.</p><Link href="/" className="saved-back">Explore the front page</Link></div> : <div className="story-grid">{stories.map((story, index) => <article className="card" key={story.id}><span className="card-index">#{String(index + 1).padStart(2, "0")}</span><Link href={`/item/${story.id}`} className="card-title">{story.title}</Link><div className="card-meta"><span className="badge badge-pts"><Flame size={9} /> {story.points ?? 0}</span><span className="badge badge-cmt"><MessageSquare size={9} /> {story.num_comments ?? 0}</span><span className="badge badge-auth">{story.author ?? "unknown"}</span></div><button type="button" className="saved-remove" onClick={() => remove(story.id)}><Trash2 size={11} /> Remove</button></article>)}</div>}
  </main>;
}
