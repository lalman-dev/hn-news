# Engineering notes

## Recovery constraints

- The recovery ZIP is a source snapshot, not a Git checkout. It does not include `.git`, `node_modules`, `.next`, `.expo`, or local environment files.
- The supplied package manifests and lockfiles are retained; no broad dependency upgrades were made.
- Web animation imports now use `motion/react`, matching the existing `motion` dependency in the lockfile.
- Next.js route boundary filenames use lowercase `loading.tsx` and `error.tsx`.

## Web decisions

- `/top`, `/new`, `/best`, `/ask`, `/show` and `/jobs` map to the corresponding Algolia feed tags/endpoints.
- `/saved` stores story metadata in browser local storage. It is deliberately not synchronized with mobile.
- Search terms are encoded with `URLSearchParams`; requests are aborted when the route changes or the search component unmounts.
- External article links are restricted to HTTP(S).
- Comment markup is sanitized to a small HTML tag allowlist before it is rendered.
- The previous newsletter form only displayed a local success message and had no subscription service. It was removed rather than implying that an email subscription had actually occurred.

## Mobile decisions

- Existing Firebase, Algolia, TanStack Query and AsyncStorage infrastructure is reused.
- The Expo starter tabs were replaced with Stories, Search and Saved screens.
- The feed supports category switching, pull-to-refresh and infinite pagination.
- Story details retrieve the existing cached Hacker News item and load child comments through the existing query hooks.
- Local bookmarks are stored in AsyncStorage and are independent from web bookmarks.
- The app display name and URL scheme were updated from the generic Expo starter values.

## Outstanding verification

The container did not have the project's dependencies installed. `npm ci` could not complete within the available execution window, and offline installation confirmed that at least one required package tarball was not cached. As a result:

1. Run `npm ci`, `npm run lint`, `npx tsc --noEmit` (if desired) and `npm run build` at the web root.
2. Run `cd mobile && npm ci && npx tsc --noEmit && npx expo-doctor`.
3. Run the mobile app on an Android emulator/device and an iOS simulator before describing either platform as device-tested.
4. Check the story and comment views against real API responses, especially very large comment trees and deleted/missing items.
5. Verify the app icon/splash assets are branded before store distribution.

No Git branch or commit was created because the provided archive contains no Git metadata. Extract the result into a new working copy or apply it to the real repository only after checking that repository's current Git status.
