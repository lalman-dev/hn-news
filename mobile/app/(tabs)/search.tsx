import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useSearch, useDebouncedValue } from '@/lib/hn/hooks';
import type { SearchParams } from '@/lib/hn/types';
import { getPalette } from '@/constants/Colors';

const initial: SearchParams = { query: '', sort: 'relevance', type: 'story', range: 'all' };
export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query, 350);
  const search = useSearch({ ...initial, query: debounced });
  const c = getPalette(useColorScheme());
  const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.paper }, header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 18 },
    kicker: { color: c.signalDim, fontSize: 8, fontWeight: '900', letterSpacing: 1.4 },
    title: { color: c.ink, fontSize: 34, fontWeight: '800', letterSpacing: -1.7, marginTop: 8 },
    subtitle: { color: c.muted, fontSize: 12, lineHeight: 18, marginTop: 6 },
    searchBox: { marginHorizontal: 18, flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderWidth: 1, borderColor: c.rule, borderRadius: 3, paddingHorizontal: 13, marginBottom: 12 },
    searchIcon: { color: c.signalDim, fontSize: 23, marginRight: 8 }, input: { flex: 1, color: c.ink, fontSize: 14, paddingVertical: 14 },
    hint: { margin: 20, marginTop: 30, padding: 18, borderTopWidth: 2, borderTopColor: c.signal, backgroundColor: c.surface },
    hintTitle: { color: c.ink, fontSize: 16, fontWeight: '700' }, hintText: { color: c.muted, fontSize: 12, lineHeight: 19, marginTop: 6 },
    message: { color: c.muted, fontSize: 12, margin: 20, lineHeight: 18 },
    result: { paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: c.rule, backgroundColor: c.surface },
    resultTitle: { color: c.ink, fontSize: 15, lineHeight: 21, fontWeight: '600' }, resultMeta: { color: c.muted, fontSize: 9, marginTop: 8 },
  });
  const openStory = useCallback((id: number) => router.push({ pathname: '/story/[id]', params: { id: String(id) } }), []);
  return <SafeAreaView style={styles.safe} edges={['top']}>
    <View style={styles.header}><Text style={styles.kicker}>THE HN NEWS ARCHIVE</Text><Text style={styles.title}>Search</Text><Text style={styles.subtitle}>Find stories, launches and conversations from across the community.</Text></View>
    <View style={styles.searchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search stories and ideas…" placeholderTextColor={c.faint} style={styles.input} returnKeyType="search" autoCapitalize="none" autoCorrect={false} clearButtonMode="while-editing" /></View>
    {!search.enabled ? <View style={styles.hint}><Text style={styles.hintTitle}>What are you curious about?</Text><Text style={styles.hintText}>Enter at least two characters to search stories, launches and discussions.</Text></View> : null}
    {search.isFetching && search.items.length === 0 ? <ActivityIndicator style={{ marginTop: 28 }} color={c.signalDim} /> : null}
    {search.isError ? <Text style={styles.message}>Search couldn’t be completed. Check your connection and try again.</Text> : null}
    {search.enabled && !search.isFetching && !search.isError && search.items.length === 0 ? <Text style={styles.message}>No stories found for “{debounced}”.</Text> : null}
    <FlatList data={search.items} keyExtractor={(item) => String(item.id)} keyboardShouldPersistTaps="handled" renderItem={({ item }) => <Pressable style={styles.result} onPress={() => openStory(item.id)}><Text style={styles.resultTitle}>{item.title ?? item.text ?? 'Untitled result'}</Text><Text style={styles.resultMeta}>{item.score ?? 0} points  ·  {item.descendants ?? 0} comments  ·  {item.by ?? 'unknown'}</Text></Pressable>} onEndReached={() => { if (search.hasNextPage && !search.isFetchingNextPage) void search.fetchNextPage(); }} onEndReachedThreshold={0.5} ListFooterComponent={search.isFetchingNextPage ? <ActivityIndicator style={{ padding: 20 }} color={c.signalDim} /> : undefined} />
  </SafeAreaView>;
}
