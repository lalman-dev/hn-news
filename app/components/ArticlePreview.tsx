"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Image as ImageIcon } from "lucide-react";

type PreviewData = {
  image: string | null;
  description: string | null;
  siteName: string | null;
};

function getDomain(value?: string) {
  if (!value) return "HACKER NEWS";
  try { return new URL(value).hostname.replace(/^www\./, "").toUpperCase(); }
  catch { return "HACKER NEWS"; }
}

export default function ArticlePreview({
  url,
  title,
  variant = "card",
}: {
  url?: string;
  title: string;
  variant?: "card" | "feature" | "detail";
}) {
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (!url || !/^https?:\/\//i.test(url)) return;
    const controller = new AbortController();
    fetch(`/api/article-preview?url=${encodeURIComponent(url)}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() as Promise<PreviewData> : null)
      .then((data) => { if (!controller.signal.aborted && data) setPreview(data); })
      .catch(() => undefined);
    return () => controller.abort();
  }, [url]);

  const domain = preview?.siteName?.toUpperCase() || getDomain(url);
  const image = preview?.image && !imageFailed ? preview.image : null;

  return (
    <div className={`article-preview article-preview--${variant}`}>
      <div className="article-preview-media">
        {image ? (
          // Publisher-provided Open Graph image; intentionally not optimized through next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={`Article artwork for ${title}`}
            loading={variant === "feature" ? "eager" : "lazy"}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="article-preview-fallback" aria-label="Article image unavailable">
            <span className="article-preview-fallback-mark"><ImageIcon size={18} /></span>
            <span className="article-preview-fallback-domain">{domain}</span>
            <span className="article-preview-fallback-title">{title}</span>
          </div>
        )}
        <span className="article-preview-source">{domain}</span>
      </div>
      {variant !== "card" && preview?.description && (
        <p className="article-preview-description">{preview.description}</p>
      )}
      {variant === "detail" && url && (
        <a className="article-preview-open" href={url} target="_blank" rel="noopener noreferrer nofollow">
          Open original publication <ArrowUpRight size={14} />
        </a>
      )}
    </div>
  );
}
