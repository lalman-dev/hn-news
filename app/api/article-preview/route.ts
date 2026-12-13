import { NextRequest, NextResponse } from "next/server";

export const revalidate = 3600;

function isPublicWebUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    const host = url.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
      host.includes(":")
    ) return null;
    return url;
  } catch {
    return null;
  }
}

function readMeta(html: string, key: string): string | null {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']*)["'][^>]*>`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${escaped}["'][^>]*>`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return match[1]
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">");
  }
  return null;
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url");
  if (!rawUrl || rawUrl.length > 2048) {
    return NextResponse.json({ error: "A valid article URL is required." }, { status: 400 });
  }

  const target = isPublicWebUrl(rawUrl);
  if (!target) {
    return NextResponse.json({ error: "Unsupported article URL." }, { status: 400 });
  }

  try {
    const response = await fetch(target.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; HNNewsReader/1.0; +https://hn.algolia.com)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "manual",
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 3600 },
    });

    if (!response.ok || response.status >= 300 && response.status < 400) {
      return NextResponse.json({ image: null, description: null, siteName: target.hostname });
    }
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) {
      return NextResponse.json({ image: null, description: null, siteName: target.hostname });
    }

    const html = (await response.text()).slice(0, 750_000);
    const imageValue = readMeta(html, "og:image") ?? readMeta(html, "twitter:image");
    let image: string | null = null;
    if (imageValue) {
      try {
        const parsed = new URL(imageValue, target);
        if (parsed.protocol === "https:" || parsed.protocol === "http:") image = parsed.toString();
      } catch { /* Ignore malformed publisher image URLs. */ }
    }

    return NextResponse.json({
      image,
      description: readMeta(html, "og:description") ?? readMeta(html, "description"),
      siteName: readMeta(html, "og:site_name") ?? target.hostname.replace(/^www\./, ""),
    }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch {
    return NextResponse.json({ image: null, description: null, siteName: target.hostname });
  }
}
