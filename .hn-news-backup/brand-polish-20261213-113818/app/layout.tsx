import type { ReactNode } from "react";
import "./globals.css";
import Navbar from "./components/Navbar";
import { ThemeProvider } from "next-themes";
import Providers from "./providers";

export const metadata = {
  title: { default: "OFFSET — Ideas move everything.", template: "%s | OFFSET" },
  description:
    "An independent reading space for technology, ideas and the people shaping what comes next. Curated from Hacker News. Built by Lalman.",
  keywords: [
    "Hacker News",
    "Next.js",
    "React",
    "Tech News",
    "Frontend Project",
  ],
  authors: [{ name: "Lalman" }],
  openGraph: {
    title: "OFFSET — Ideas move everything.",
    description:
      "An independent reading space for technology, ideas and the people shaping what comes next. Built by Lalman.",
    url: "https://hn-news-two.vercel.app",
    siteName: "OFFSET",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "OFFSET — Ideas move everything.",
    description:
      "An independent reading space for technology and ideas. Built by Lalman.",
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
                <div className="site-footer-brand">
                  <span className="site-footer-wordmark">OFFSET<span>.</span></span>
                  <span className="site-footer-byline">AN INDEPENDENT READING SPACE</span>
                </div>
                <p>Designed &amp; built by <a href="https://lalman.dev" target="_blank" rel="noopener noreferrer">Lalman</a>.</p>
                <p className="site-footer-source">Stories sourced from Hacker News. Original reporting belongs to its publishers.</p>
              </div>
            </footer>
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
