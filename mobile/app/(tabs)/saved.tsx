import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getBookmarks, removeBookmark, type SavedStory } from '@/lib/bookmarks/storage';
import { getPalette } from '@/constants/Colors';

export default function SavedScreen() {
  const router = useRouter();
  const [stories, setStories] = useState<SavedStory[]>([]);
  const [loading, setLoading] = useState(true);
  const c = getPalette(useColorScheme());
  const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.paper }, header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 22, borderBottomWidth: 1, borderBottomColor: c.rule },
    kicker: { color: c.signalDim, fontSize: 8, fontWeight: '900', letterSpacing: 1.4 }, title: { color: c.ink, fontSize: 31, fontWeight: '800', letterSpacing: -1.4, marginTop: 8 },
    subtitle: { color: c.muted, fontSize: 12, lineHeight: 18, marginTop: 6 }, empty: { alignItems: 'flex-start', padding: 22, margin: 18, backgroundColor: c.surface, borderTopWidth: 2, borderTopColor: c.signal },
    emptyIcon: { color: c.signalDim, fontSize: 28 }, emptyTitle: { color: c.ink, fontSize: 16, fontWeight: '700', marginTop: 8 }, emptyText: { color: c.muted, fontSize: 12, lineHeight: 18, marginTop: 6 },
    card: { backgroundColor: c.surface, paddingHorizontal: 20, paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: c.rule, flexDirection: 'row', alignItems: 'center', gap: 12 },
    cardTitle: { color: c.ink, fontSize: 15, lineHeight: 21, fontWeight: '600' }, meta: { color: c.muted, fontSize: 9, marginTop: 7 }, remove: { color: c.danger, fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  });
  const load = useCallback(async () => { setLoading(true); try { setStories(await getBookmarks()); } catch { setStories([]); } finally { setLoading(false); } }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  return <SafeAreaView style={styles.safe} edges={['top']}>
    <View style={styles.header}><Text style={styles.kicker}>YOUR READING LIST</Text><Text style={styles.title}>Saved stories</Text><Text style={styles.subtitle}>Your bookmarks, kept privately on this device.</Text></View>
    {loading ? <ActivityIndicator style={{ marginTop: 28 }} color={c.signalDim} /> : null}
    {stories.length === 0 && !loading ? <View style={styles.empty}><Text style={styles.emptyIcon}>◇</Text><Text style={styles.emptyTitle}>Nothing saved yet</Text><Text style={styles.emptyText}>Bookmark a story to keep it close for later.</Text></View> : null}
    <FlatList data={stories} keyExtractor={(item) => String(item.id)} renderItem={({ item }) => <View style={styles.card}><Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/story/[id]', params: { id: String(item.id) } })}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.meta}>{item.score ?? 0} points · {item.descendants ?? 0} comments · {item.by ?? 'unknown'}</Text></Pressable><Pressable onPress={async () => { await removeBookmark(item.id); await load(); }} hitSlop={10}><Text style={styles.remove}>REMOVE</Text></Pressable></View>} />
  </SafeAreaView>;
}
