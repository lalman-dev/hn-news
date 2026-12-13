import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getBookmarks, removeBookmark, type SavedStory } from '@/lib/bookmarks/storage';

export default function SavedScreen() {
  const router = useRouter();
  const [stories, setStories] = useState<SavedStory[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { setLoading(true); try { setStories(await getBookmarks()); } catch { setStories([]); } finally { setLoading(false); } }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  return <SafeAreaView style={styles.safe} edges={['top']}>
    <View style={styles.header}><Text style={styles.kicker}>YOUR READING LIST</Text><Text style={styles.title}>Saved stories</Text><Text style={styles.subtitle}>Bookmarks stay on this device. No account or sync required.</Text></View>
    {loading ? <ActivityIndicator style={{ marginTop: 28 }} color="#b8e85a" /> : null}
    {stories.length === 0 && !loading ? <View style={styles.empty}><Text style={styles.emptyIcon}>◇</Text><Text style={styles.emptyTitle}>Nothing saved yet</Text><Text style={styles.emptyText}>Tap the bookmark on any story to keep it here for later.</Text></View> : null}
    <FlatList data={stories} keyExtractor={(item) => String(item.id)} renderItem={({ item }) => <View style={styles.card}><Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/story/[id]', params: { id: String(item.id) } })}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.meta}>{item.score ?? 0} points · {item.descendants ?? 0} comments · {item.by ?? 'unknown'}</Text></Pressable><Pressable onPress={async () => { await removeBookmark(item.id); await load(); }} hitSlop={10}><Text style={styles.remove}>REMOVE</Text></Pressable></View>} />
  </SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: '#f3f5ef' }, header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 22 }, kicker: { color: '#b8e85a', fontSize: 9, fontWeight: '800', letterSpacing: 1.6 }, title: { color: '#17251f', fontSize: 28, fontWeight: '800', letterSpacing: -0.8, marginTop: 7 }, subtitle: { color: '#718077', fontSize: 12, lineHeight: 18, marginTop: 5 }, empty: { alignItems: 'center', padding: 32, margin: 18, backgroundColor: '#fbfcf8', borderRadius: 12 }, emptyIcon: { color: '#b8e85a', fontSize: 36 }, emptyTitle: { color: '#17251f', fontSize: 16, fontWeight: '700', marginTop: 8 }, emptyText: { color: '#718077', fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 }, card: { backgroundColor: '#fbfcf8', paddingHorizontal: 20, paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: '#dce4d9', flexDirection: 'row', alignItems: 'center', gap: 12 }, cardTitle: { color: '#17251f', fontSize: 14, lineHeight: 20, fontWeight: '600' }, meta: { color: '#718077', fontSize: 10, marginTop: 7 }, remove: { color: '#8b6258', fontSize: 9, fontWeight: '800', letterSpacing: 0.7 } });
