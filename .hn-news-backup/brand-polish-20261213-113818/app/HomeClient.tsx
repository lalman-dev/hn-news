"use client";

import { motion, type Variants } from "motion/react";
import Link from "next/link";
import BookmarkButton from "@/app/components/BookmarkButton";
import SearchInput from "./components/SearchInput";
import ArticlePreview from "./components/ArticlePreview";
import { ArrowUpRight, Flame, MessageSquare, TrendingUp, User } from "lucide-react";

type Story = {
  objectID: string;
  title: string;
  url?: string;
  points?: number;
  author?: string;
  num_comments?: number;
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.045, delayChildren: 0.08 } },
};
const cardAnim: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: "easeOut" } },
};

function getDomain(value?: string) {
  if (!value) return "HACKER NEWS";
  try { return new URL(value).hostname.replace(/^www\./, ""); }
  catch { return "HACKER NEWS"; }
}

function StoryMeta({ item }: { item: Story }) {
  return (
    <div className="card-meta">
      <span className="badge badge-pts"><Flame size={9} /> {item.points ?? 0} pts</span>
      <span className="badge badge-cmt"><MessageSquare size={9} /> {item.num_comments ?? 0} comments</span>
      <span className="badge badge-auth"><User size={9} /> {item.author ?? "community"}</span>
    </div>
  );
}

export default function HomeClient({ stories }: { stories: Story[] }) {
  const [lead, ...rest] = stories;

  return (
    <motion.main id="main-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="page offset-home">
      <section className="offset-masthead">
        <div className="offset-masthead-copy">
          <p className="page-eyebrow"><span className="signal-dot" /> THE DAILY SIGNAL <span className="eyebrow-divider">/</span> TECHNOLOGY, IDEAS &amp; CULTURE</p>
          <h1 className="offset-display-title">Ideas move<br /><span>everything.</span></h1>
          <p className="offset-intro">A considered view of what builders, thinkers and curious minds are talking about today.</p>
        </div>
        <aside className="offset-feed-stat">
          <span className="stat-kicker">THE FRONT PAGE</span>
          <strong>{String(stories.length).padStart(2, "0")}</strong>
          <span className="stat-label">STORIES IN THE FEED</span>
          <span className="stat-rule" />
          <span className="stat-caption">Updated throughout the day</span>
        </aside>
      </section>

      <section className="offset-feed" aria-label="Front page stories">
        <div className="offset-feed-toolbar">
          <div className="offset-section-label"><TrendingUp size={13} /> WHAT&apos;S MOVING</div>
          <div className="offset-search"><SearchInput /></div>
        </div>

        {!lead ? (
          <p role="status" className="offset-empty">No stories are available right now. Please try again shortly.</p>
        ) : (
          <>
            <motion.article className="offset-feature" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <div className="offset-feature-index"><span>01</span><small>EDITOR&apos;S SIGNAL</small></div>
              <div className="offset-feature-main">
                <p className="offset-domain">{getDomain(lead.url)}</p>
                <Link href={`/item/${lead.objectID}`} className="offset-feature-title">{lead.title}</Link>
                <p className="offset-feature-deck">A story worth your attention. Explore the original publication, then join the conversation.</p>
                <StoryMeta item={lead} />
                <Link href={`/item/${lead.objectID}`} className="offset-explore">EXPLORE STORY <ArrowUpRight size={14} /></Link>
              </div>
              <div className="offset-feature-media">
                <ArticlePreview url={lead.url} title={lead.title} variant="feature" />
                <BookmarkButton compact story={{ id: lead.objectID, title: lead.title, url: lead.url, points: lead.points, author: lead.author, num_comments: lead.num_comments }} />
              </div>
            </motion.article>

            <div className="offset-list-heading"><span>THE READING LIST</span><span>{String(rest.length).padStart(2, "0")} MORE STORIES</span></div>
            <motion.div className="offset-story-list" variants={stagger} initial="hidden" animate="visible">
              {rest.map((item, index) => (
                <motion.article key={item.objectID} variants={cardAnim} className="offset-story-row">
                  <span className="offset-row-index">{String(index + 2).padStart(2, "0")}</span>
                  <div className="offset-row-copy">
                    <span className="offset-domain">{getDomain(item.url)}</span>
                    <Link href={`/item/${item.objectID}`} className="offset-row-title">{item.title}</Link>
                    <StoryMeta item={item} />
                  </div>
                  <div className="offset-row-media"><ArticlePreview url={item.url} title={item.title} variant="card" /></div>
                  <div className="offset-row-actions">
                    <BookmarkButton compact story={{ id: item.objectID, title: item.title, url: item.url, points: item.points, author: item.author, num_comments: item.num_comments }} />
                    <Link href={`/item/${item.objectID}`} aria-label={`Explore ${item.title}`} className="offset-row-open"><ArrowUpRight size={16} /></Link>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </>
        )}
      </section>
      <p className="offset-attribution">INDEPENDENTLY DESIGNED BY LALMAN <span>·</span> STORIES VIA HACKER NEWS</p>
    </motion.main>
  );
}
