# Hacker News Portal

A focused Hacker News reader with two independently runnable experiences: a server-rendered Next.js web app and a native-first Expo mobile app. The product keeps the recognizable Hacker News identity while giving stories, discussions and saved reading a clearer, calmer presentation.

## Product features

### Web

- Front page powered by the Hacker News Algolia API.
- Top, New, Best, Ask HN, Show HN and Jobs feeds.
- Story detail pages with nested, collapsible discussions.
- Search suggestions and shareable search-result URLs.
- Browser-local saved stories at `/saved` (no account or cloud sync).
- Light/dark theme support, responsive navigation, loading and error states.
- Comment HTML is reduced to a conservative allowlist before rendering.

### Mobile

- Expo Router tab navigation for Stories, Search and Saved.
- Top, New, Best, Ask HN, Show HN and Jobs feeds using the existing Firebase API integration.
- Pull-to-refresh and paginated feed loading.
- Story details, nested comment threads, external article links and native sharing.
- On-device bookmarks using AsyncStorage.
- TanStack Query caching and persisted feed/story data for a more resilient reading experience.
- Native loading, empty and network-error states.

Bookmarks are intentionally independent: web uses browser local storage and mobile uses AsyncStorage. They do not sync between devices.

## Architecture

```text
.
├── app/                    # Next.js App Router web application
│   ├── [category]/         # Hacker News feed routes
│   ├── item/[id]/          # Story details and discussion
│   ├── search/[keyword]/   # Shareable search results
│   ├── saved/              # Browser-local reading list
│   ├── components/         # Navigation, search, theme and bookmarks
│   └── lib/hnApi.ts        # Web API fetch helper
└── mobile/                 # Expo / React Native application
    ├── app/                # Expo Router screens and tabs
    ├── components/         # Native story components
    └── lib/
        ├── hn/             # Firebase, Algolia, query hooks and types
        ├── bookmarks/      # AsyncStorage bookmark persistence
        └── query/          # TanStack Query client and cache persistence
```

The two apps share the Hacker News data sources and product concepts, but keep platform-specific navigation, UI and persistence. No custom backend, authentication, AI API or paid service is required.

## Run the web app

From the repository root:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Available scripts:

```bash
npm run dev
npm run lint
npm run build
```

## Run the mobile app

Install mobile dependencies separately:

```bash
cd mobile
npm ci
npx expo start
```

Then open the project with an Android or iOS simulator, or a compatible Expo development client. Use `a` for Android or `i` for iOS when the relevant simulator is installed.

## Data sources

- Hacker News Firebase API: feeds and item/comment retrieval.
- Hacker News Algolia API: web feed/search and mobile search.

The public APIs can return missing, deleted or partial items and can be temporarily unavailable. Screens include corresponding empty, loading and retry states; upstream availability is outside this project's control.

## Product decisions

- Preserve Hacker News identity; improve presentation and usability rather than replacing the product concept.
- Keep mobile native-first rather than mirroring the web layout.
- Keep bookmarks local to each platform for the first release.
- Prioritize a demonstrable portfolio release; public distribution can follow after device QA.
- Avoid new backend infrastructure and paid APIs in the initial scope.

## Verification status

The source archive used for this recovery did not contain Git metadata or installed dependencies. TypeScript/TSX syntax parsing completed for the source files, but full TypeScript checks, lint, production build, Expo Doctor and simulator/device testing still need to be run in an environment with dependencies installed. Do not treat this README as a claim that those checks have passed.

## Author

**Lalman** · [Portfolio](https://lalman.dev) · [GitHub](https://github.com/lalman-dev) · [LinkedIn](https://linkedin.com/in/lalman-dev)
