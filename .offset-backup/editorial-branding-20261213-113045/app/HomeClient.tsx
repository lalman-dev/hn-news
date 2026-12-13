"use client";

import { motion, type Variants } from "motion/react";
import Link from "next/link";
import BookmarkButton from "@/app/components/BookmarkButton";
import SearchInput from "./components/SearchInput";
import { ArrowUpRight, Flame, MessageSquare, UserRound, TrendingUp } from "lucide-react";

type Story = {
  objectID: string;
  title: string;
  url?: string;
  points?: number;
  author?: string;
  num_comments?: number;
};

const listVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.045, delayChildren: 0.06 } },
};
const rowVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: "easeOut" } },
};

function getDomain(url?: string) {
  if (!url) return "HACKER NEWS";
  try {
    return new URL(url).hostname.replace(/^www\./, "").toUpperCase();
  } catch {
    return "HACKER NEWS";
  }
}

function StoryMeta({ item }: { item: Story }) {
  return (
    <div className="offset-story-meta">
      <span><Flame size={12} /> {item.points ?? 0} points</span>
      <span><MessageSquare size={12} /> {item.num_comments ?? 0} comments</span>
      <span><UserRound size={12} /> {item.author ?? "unknown"}</span>
    </div>
  );
}

export default function HomeClient({ stories }: { stories: Story[] }) {
  const [lead, ...rest] = stories;

  return (
    <motion.main
      id="main-content"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="page offset-home"
    >
      <section className="offset-masthead">
        <div className="offset-masthead-copy">
          <div className="offset-kicker"><span className="offset-live-dot" /> THE DAILY SIGNAL <span className="offset-kicker-date">/ HACKER NEWS, REFRAMED</span></div>
          <h1 className="offset-display-title">Ideas move<br /><em>everything.</em></h1>
          <p className="offset-deck">A considered view of what builders, thinkers and curious minds are talking about today.</p>
        </div>
        <div className="offset-edition">
          <span className="offset-edition-label">THE FRONT PAGE</span>
          <strong>{String(stories.length).padStart(2, "0")}</strong>
          <span>STORIES IN THE FEED</span>
          <div className="offset-edition-rule" />
          <span className="offset-edition-note">Updated throughout the day</span>
        </div>
      </section>

      <div className="offset-toolbar">
        <div className="offset-section-label"><TrendingUp size={14} /> WHAT'S MOVING</div>
        <div className="offset-search"><SearchInput /></div>
      </div>

      {stories.length === 0 ? (
        <div className="offset-empty" role="status">No stories are available right now. Please refresh in a moment.</div>
      ) : (
        <>
          {lead && (
            <section className="offset-feature" aria-label="Featured story">
              <div className="offset-feature-index">
                <span>01</span><span>EDITOR'S SIGNAL</span>
              </div>
              <div className="offset-feature-content">
                <div className="offset-domain">{getDomain(lead.url)}</div>
                <Link href={`/item/${lead.objectID}`} className="offset-feature-title">{lead.title}</Link>
                <p className="offset-feature-description">The conversation starts here. Open the story for the source, context and community discussion.</p>
                <div className="offset-feature-bottom">
                  <StoryMeta item={lead} />
                  <Link href={`/item/${lead.objectID}`} className="offset-read-link">Explore story <ArrowUpRight size={15} /></Link>
                </div>
              </div>
              <div className="offset-feature-save">
                <BookmarkButton compact story={{ id: lead.objectID, title: lead.title, url: lead.url, points: lead.points, author: lead.author, num_comments: lead.num_comments }} />
              </div>
              <div className="offset-feature-mark" aria-hidden="true">↗</div>
            </section>
          )}

          <section className="offset-feed-section" aria-label="More stories">
            <div className="offset-feed-heading">
              <div><span className="offset-section-number">01 — {String(rest.length).padStart(2, "0")}</span><h2>Further reading</h2></div>
              <span className="offset-feed-caption">THE REST OF THE SIGNAL</span>
            </div>
            <motion.div className="offset-story-list" variants={listVariants} initial="hidden" animate="visible">
              {rest.map((item, index) => (
                <motion.article key={item.objectID} variants={rowVariants} className="offset-story-row">
                  <span className="offset-row-number">{String(index + 2).padStart(2, "0")}</span>
                  <div className="offset-row-main">
                    <div className="offset-domain">{getDomain(item.url)}</div>
                    <Link href={`/item/${item.objectID}`} className="offset-row-title">{item.title}</Link>
                    <StoryMeta item={item} />
                  </div>
                  <div className="offset-row-actions">
                    <BookmarkButton compact story={{ id: item.objectID, title: item.title, url: item.url, points: item.points, author: item.author, num_comments: item.num_comments }} />
                    <Link href={`/item/${item.objectID}`} aria-label={`Open ${item.title}`} className="offset-row-arrow"><ArrowUpRight size={17} /></Link>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </section>
        </>
      )}
      <footer className="offset-footer"><span>BUILT FOR THE CURIOUS.</span><span>POWERED BY THE HACKER NEWS COMMUNITY <span className="offset-footer-dot">●</span></span></footer>
    </motion.main>
  );
}
