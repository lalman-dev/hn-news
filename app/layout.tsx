import type { ReactNode } from "react";
import "./globals.css";
import Navbar from "./components/Navbar";
import { ThemeProvider } from "next-themes";
import Providers from "./providers";

const siteUrl = "https://hn-news-two.vercel.app";
export const metadata = {
  metadataBase: new URL("https://hn-news-two.vercel.app"),
  title: { default: "Hacker News Portal", template: "%s | HN Portal" },
  description:
    "A considered reading experience for technology, ideas and the people shaping what comes next. Stories from Hacker News, presented with their original publishers and community discussions.",
  applicationName: "HN News",
  keywords: [
    "Hacker News",
    "technology news",
    "Next.js",
    "React",
    "TypeScript",
  ],
  authors: [{ name: "Lalman", url: "https://lalman.dev" }],
  creator: "Lalman",
  publisher: "HN News",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: "HN News — Ideas move everything.",
    description:
      "A considered reading experience for technology, ideas and the people shaping what comes next.",
    url: siteUrl,
    siteName: "HN News",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "HN News — Ideas move everything",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HN News — Ideas move everything.",
    description: "A considered reading experience for technology and ideas.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <div className="top-bar" />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Providers>
            <Navbar />
            {children}
            <footer className="site-footer">
              <div className="site-footer-inner">
                <div className="site-footer-note">
                  <span className="site-footer-built">
                    A considered reading experience for the curious.
                  </span>
                  <span className="site-footer-stack">
                    BUILT WITH NEXT.JS <i /> REACT <i /> TYPESCRIPT <i />{" "}
                    TAILWIND CSS
                  </span>
                </div>
                <p className="site-footer-credit">
                  Made by{" "}
                  <a
                    href="https://lalman.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Lalman
                  </a>
                  <span aria-hidden="true"> ↗</span>
                </p>
                <p className="site-footer-source">
                  Stories and community discussion via Hacker News. Original
                  articles remain with their publishers.
                </p>
              </div>
            </footer>
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
