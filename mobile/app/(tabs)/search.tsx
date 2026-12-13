import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useSearch, useDebouncedValue } from '@/lib/hn/hooks';
import type { SearchParams } from '@/lib/hn/types';

const initial: SearchParams = { query: '', sort: 'relevance', type: 'story', range: 'all' };
export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query, 350);
  const search = useSearch({ ...initial, query: debounced });
  const openStory = useCallback((id: number) => router.push({ pathname: '/story/[id]', params: { id: String(id) } }), []);
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}><Text style={styles.kicker}>EXPLORE THE ARCHIVE</Text><Text style={styles.title}>Search</Text><Text style={styles.subtitle}>Find stories and conversations from the Hacker News community.</Text></View>
      <View style={styles.searchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search Hacker News" placeholderTextColor="#a9b5aa" style={styles.input} returnKeyType="search" autoCapitalize="none" autoCorrect={false} clearButtonMode="while-editing" /></View>
      {!search.enabled ? <View style={styles.hint}><Text style={styles.hintTitle}>What are you curious about?</Text><Text style={styles.hintText}>Enter at least two characters to search stories, launches and discussions.</Text></View> : null}
      {search.isFetching && search.items.length === 0 ? <ActivityIndicator style={{ marginTop: 28 }} color="#b8e85a" /> : null}
      {search.isError ? <Text style={styles.message}>Search couldn’t be completed. Check your connection and try again.</Text> : null}
      {search.enabled && !search.isFetching && !search.isError && search.items.length === 0 ? <Text style={styles.message}>No stories found for “{debounced}”.</Text> : null}
      <FlatList data={search.items} keyExtractor={(item) => String(item.id)} keyboardShouldPersistTaps="handled" renderItem={({ item }) => <Pressable style={styles.result} onPress={() => openStory(item.id)}><Text style={styles.resultTitle}>{item.title ?? item.text ?? 'Untitled result'}</Text><Text style={styles.resultMeta}>{item.score ?? 0} points  ·  {item.descendants ?? 0} comments  ·  {item.by ?? 'unknown'}</Text></Pressable>} onEndReached={() => { if (search.hasNextPage && !search.isFetchingNextPage) void search.fetchNextPage(); }} onEndReachedThreshold={0.5} ListFooterComponent={search.isFetchingNextPage ? <ActivityIndicator style={{ padding: 20 }} color="#b8e85a" /> : null} />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: '#f3f5ef' }, header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 18 }, kicker: { color: '#b8e85a', fontSize: 9, fontWeight: '800', letterSpacing: 1.6 }, title: { color: '#17251f', fontSize: 30, fontWeight: '800', letterSpacing: -1, marginTop: 6 }, subtitle: { color: '#718077', fontSize: 12, lineHeight: 18, marginTop: 5 }, searchBox: { marginHorizontal: 18, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fbfcf8', borderWidth: 1, borderColor: '#dce4d9', borderRadius: 10, paddingHorizontal: 13, marginBottom: 12 }, searchIcon: { color: '#b8e85a', fontSize: 24, marginRight: 8 }, input: { flex: 1, color: '#17251f', fontSize: 14, paddingVertical: 14 }, hint: { margin: 20, marginTop: 30 }, hintTitle: { color: '#17251f', fontSize: 16, fontWeight: '700' }, hintText: { color: '#718077', fontSize: 12, lineHeight: 19, marginTop: 6 }, message: { color: '#718077', fontSize: 12, margin: 20, lineHeight: 18 }, result: { paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#dce4d9', backgroundColor: '#fbfcf8' }, resultTitle: { color: '#17251f', fontSize: 14, lineHeight: 20, fontWeight: '600' }, resultMeta: { color: '#718077', fontSize: 10, marginTop: 8 } });
