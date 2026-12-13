import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import type { HNItem } from '@/lib/hn/types';
import { isBookmarked, removeBookmark, saveBookmark } from '@/lib/bookmarks/storage';

const colors = { ink: '#17251f', muted: '#718077', orange: '#8fbf36', line: '#dce4d9', paper: '#fbfcf8' };

function age(time: number) {
  const minutes = Math.max(0, Math.floor(Date.now() / 1000 - time) / 60);
  if (minutes < 60) return `${Math.floor(minutes)}m`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
  return `${Math.floor(minutes / 1440)}d`;
}

export default function StoryCard({ item, index }: { item: HNItem; index: number }) {
  const [saved, setSaved] = useState(false);
  const refreshBookmark = useCallback(() => { let active = true; void isBookmarked(item.id).then((value) => { if (active) setSaved(value); }); return () => { active = false; }; }, [item.id]);
  useFocusEffect(refreshBookmark);

  async function toggleSaved() {
    if (saved) await removeBookmark(item.id);
    else await saveBookmark({ id: item.id, title: item.title ?? 'Untitled story', by: item.by, url: item.url, score: item.score, descendants: item.descendants, time: item.time, savedAt: Date.now() });
    setSaved(!saved);
  }

  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={() => router.push({ pathname: '/story/[id]', params: { id: String(item.id) } })} accessibilityRole="button" accessibilityLabel={`Open story ${item.title ?? 'Untitled story'}`}>
      <View style={styles.topline}>
        <Text style={styles.index}>{String(index + 1).padStart(2, '0')}</Text>
        <Text style={styles.domain} numberOfLines={1}>{item.url ? (() => { try { return new URL(item.url).hostname.replace(/^www\./, ''); } catch { return 'HACKER NEWS'; } })() : item.type === 'job' ? 'JOBS' : 'HACKER NEWS'}</Text>
        <Pressable onPress={(event) => { event.stopPropagation(); void toggleSaved(); }} hitSlop={10} accessibilityRole="button" accessibilityLabel={saved ? 'Remove bookmark' : 'Bookmark story'}>
          <Text style={[styles.bookmark, saved && styles.bookmarked]}>{saved ? '◆' : '◇'}</Text>
        </Pressable>
      </View>
      <Text style={styles.title}>{item.title ?? 'Untitled story'}</Text>
      <View style={styles.meta}>
        <Text style={styles.points}>{item.score ?? 0} points</Text>
        <Text style={styles.dot}>·</Text>
        <Text style={styles.metaText}>{item.descendants ?? 0} comments</Text>
        <Text style={styles.dot}>·</Text>
        <Text style={styles.metaText}>{item.by ?? 'unknown'} · {age(item.time)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.paper, paddingHorizontal: 22, paddingVertical: 19, borderBottomWidth: 1, borderBottomColor: colors.line },
  pressed: { backgroundColor: '#e9eee5' },
  topline: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 9 },
  index: { color: colors.orange, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  domain: { flex: 1, color: colors.muted, fontSize: 10, fontWeight: '600', letterSpacing: 1.1, textTransform: 'uppercase' },
  bookmark: { color: colors.muted, fontSize: 22, lineHeight: 22 },
  bookmarked: { color: colors.orange },
  title: { color: colors.ink, fontSize: 16, lineHeight: 23, fontWeight: '700', letterSpacing: -0.35 },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7, marginTop: 12 },
  points: { color: colors.orange, fontSize: 11, fontWeight: '700' },
  dot: { color: '#a9b5aa', fontSize: 12 },
  metaText: { color: colors.muted, fontSize: 11 },
});
