import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { Query } from '@tanstack/react-query';
import {
  PersistQueryClientProvider,
  type PersistQueryClientProviderProps,
} from '@tanstack/react-query-persist-client';
import type { ReactNode } from 'react';

import type { HNItem } from '@/lib/hn/types';

import { CACHE_MAX_AGE_MS, queryClient } from './client';

const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'hn-query-cache',
  throttleTime: 2_000,
});

/**
 * Persist only what makes offline reading useful and keeps storage small:
 * feed pages and non-comment items. Ids, comments and searches are refetched.
 */
function shouldPersist(query: Query): boolean {
  if (query.state.status !== 'success') return false;
  const [root, kind] = query.queryKey;
  if (root !== 'hn') return false;
  if (kind === 'feed') return true;
  if (kind === 'item') return (query.state.data as HNItem | null)?.type !== 'comment';
  return false;
}

const persistOptions: PersistQueryClientProviderProps['persistOptions'] = {
  persister,
  maxAge: CACHE_MAX_AGE_MS,
  // Bump when cached data shapes change.
  buster: '1',
  dehydrateOptions: { shouldDehydrateQuery: shouldPersist },
};

export function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      {children}
    </PersistQueryClientProvider>
  );
}
