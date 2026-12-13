# Hacker News Portal

A modern, native-first Hacker News reading experience available on the web and mobile.

Hacker News Portal brings together two independently runnable applications: a server-rendered **Next.js web application** and an **Expo / React Native mobile application**. It preserves the recognizable Hacker News identity while providing a more considered, responsive and accessible way to explore stories, discussions and saved reading.

**Web:** https://hn-news-two.vercel.app  
**Repository:** https://github.com/lalman-dev/hn-news

---

## Product Features

### Web Application

- Front page powered by the Hacker News Algolia API.
- Top, New, Best, Ask HN, Show HN and Jobs feeds.
- Story detail pages with nested, collapsible discussions.
- Search suggestions and shareable search-result URLs.
- Browser-local saved stories at `/saved`.
- Responsive navigation and light/dark theme support.
- Loading, empty and error states.
- Conservative HTML sanitization for comment content.
- Open Graph metadata and social-sharing support.

### Mobile Application

A dedicated React Native application built with Expo and Expo Router, designed around native mobile interaction rather than simply reproducing the web interface.

- Native tab navigation for Stories, Search and Saved.
- Top, New, Best, Ask HN, Show HN and Jobs feeds.
- Hacker News Firebase integration for story and discussion data.
- Algolia-powered search.
- Pull-to-refresh and paginated feed loading.
- Story detail screens and nested comment threads.
- External article links and native sharing.
- On-device bookmarks using AsyncStorage.
- TanStack Query for asynchronous data fetching and caching.
- Persisted query data for improved resilience between sessions.
- Native loading, empty and network-error states.
- Dedicated Android application configuration and app assets.
- EAS Build configuration for preparing native application builds.

### Platform Independence

The web and mobile applications share product concepts and Hacker News data sources, but maintain separate platform-specific interfaces and persistence.

Bookmarks are intentionally independent:

- Web: browser local storage.
- Mobile: device-local AsyncStorage.

Bookmarks do not synchronize between platforms or devices.

---

## Technology Stack

| Area | Technology |
|---|---|
| Web framework | Next.js App Router |
| Web language | TypeScript |
| Web styling | Tailwind CSS |
| Mobile framework | Expo / React Native |
| Mobile navigation | Expo Router |
| Mobile language | TypeScript |
| Server state | TanStack Query |
| Local persistence | AsyncStorage |
| Web data | Hacker News Algolia API |
| Mobile data | Hacker News Firebase API and Algolia |
| Native builds | EAS Build |
| Web deployment | Vercel |

---

## Repository Structure

```text
.
├── app/                         # Next.js web application
│   ├── [category]/              # Hacker News feed routes
│   ├── item/[id]/               # Story details and discussion
│   ├── search/[keyword]/        # Shareable search results
│   ├── saved/                   # Browser-local reading list
│   ├── components/              # Web UI components
│   └── lib/                     # Web API utilities
│
├── mobile/                      # Expo / React Native application
│   ├── app/                     # Expo Router screens and tabs
│   ├── components/               # Native UI components
│   ├── assets/                  # Android and application assets
│   ├── lib/
│   │   ├── hn/                  # API, hooks and data types
│   │   ├── bookmarks/           # AsyncStorage persistence
│   │   └── query/               # Query client and cache persistence
│   ├── app.json                 # Expo application configuration
│   ├── eas.json                 # EAS build profiles
│   └── package.json             # Mobile dependencies
│
└── README.md
```

The web and mobile applications are independently runnable. Mobile dependencies are managed separately inside `mobile/`.

---

## Getting Started

### 1. Web Application

From the repository root:

```bash
npm ci
npm run dev
```

Open:

http://localhost:3000

Available scripts:

```bash
npm run dev
npm run lint
npm run build
```

### 2. Mobile Application

Navigate into the mobile directory:

```bash
cd mobile
npm ci
```

Start the Expo development server:

```bash
npx expo start
```

Open the application using a compatible Expo development client or simulator.

Available shortcuts when the relevant simulators are installed:

- `a` — Android emulator.
- `i` — iOS simulator.

### 3. Android Application Build

The mobile project includes Android-specific application assets and EAS Build configuration.

To prepare an Android build:

```bash
cd mobile
npx eas-cli login
npx eas-cli build:configure
npx eas-cli build --platform android
```

The build process may require an Expo account, valid application identifiers and the appropriate Android signing configuration.

For a distributable Android APK, configure the appropriate EAS build profile and Android build type before requesting the build.

Build output and distribution depend on the selected EAS profile.

---

## Architecture and Data Sources

### Hacker News Firebase API

Used by the mobile application for:

- Story feeds.
- Individual stories.
- Comments and discussion threads.

### Hacker News Algolia API

Used for:

- Web feeds and search.
- Mobile search.
- Search-result retrieval.

Both applications consume public Hacker News services. No custom backend, authentication system or paid API is required for the current product scope.

Public APIs can return missing, deleted or partial records and may occasionally be unavailable. Applications provide appropriate loading, empty and retry states.

---

## Product Decisions

- Preserve the familiar Hacker News identity while improving presentation and usability.
- Build mobile as a native-first experience rather than a web-layout conversion.
- Keep web and mobile independently runnable.
- Keep bookmarks local to each platform for the initial release.
- Use established public Hacker News data sources.
- Use local persistence and query caching to improve reading continuity.
- Avoid introducing unnecessary backend infrastructure or paid APIs.
- Prioritize a demonstrable portfolio release, with broader mobile distribution following device testing.

---

## Verification and Release Status

### Web

- Production Next.js build completed successfully.
- TypeScript build checks passed.
- Static page generation completed successfully.
- Production source pushed to GitHub `master`.
- Production deployment available at https://hn-news-two.vercel.app.

### Mobile

- Expo / React Native application foundation committed to GitHub.
- Android application assets and configuration included.
- EAS build configuration included.
- Native Android build, installation and physical-device QA remain separate release verification steps.

The presence of build configuration does not imply that an installable APK or production Android release has already been generated.

---

## Author

**Lalman**

- Portfolio: https://lalman.dev
- GitHub: https://github.com/lalman-dev
- LinkedIn: https://linkedin.com/in/lalman-dev
