# OFFSET — Editorial & Creator Identity Update

This update evolves the existing OFFSET/Hacker News reader into a creator-branded editorial reading experience.

## Included
- Explicit OFFSET identity with a visible “by Lalman” byline in navigation, homepage attribution, footer and metadata.
- Editorial lead story plus a ranked reading list with responsive article artwork slots.
- Publisher Open Graph image, description and site-name previews via `/api/article-preview`.
- Article preview on the story detail page while retaining Hacker News discussion as a distinct section.
- Publisher attribution and direct original-publication links.
- Responsive layouts and reduced-motion support.

## Content model / important distinction
The Hacker News API provides story metadata and community discussion; it does not provide the full text of linked publisher articles. This update retrieves publisher-supplied Open Graph metadata (including `og:image` and descriptions) for previews. The full article remains on the publisher's site and is opened through its original URL. It does not scrape or republish full copyrighted articles.

## Apply
From the `hn-news` project root:

```bash
bash /path/to/offset-enhancement/apply-offset-enhancement.sh
```

Or pass the project path explicitly:

```bash
bash /path/to/offset-enhancement/apply-offset-enhancement.sh /absolute/path/to/hn-news
```

The script backs up every replaced file under `.offset-backup/editorial-branding-<timestamp>/`, does not touch `.git`, dependencies, lockfiles or environment files, and does not install packages.

## Verify
```bash
git status --short
git diff --stat
npm run lint
npm run build
```
