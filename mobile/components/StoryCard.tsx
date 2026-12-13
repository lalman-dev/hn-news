import { useCallback, useState } from 'react';
import { useFocusEffect, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import type { HNItem } from '@/lib/hn/types';
import { isBookmarked, removeBookmark, saveBookmark } from '@/lib/bookmarks/storage';
import ArticleThumbnail from '@/components/ArticleThumbnail';
import { getPalette } from '@/constants/Colors';

function age(time: number) {
  const minutes = Math.max(0, Math.floor((Date.now() / 1000 - time) / 60));
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
  return `${Math.floor(minutes / 1440)}d`;
}
function domainFor(item: HNItem) {
  if (!item.url) return item.type === 'job' ? 'JOBS' : item.type === 'poll' ? 'POLL' : 'HACKER NEWS';
  try { return new URL(item.url).hostname.replace(/^www\./, ''); }
  catch { return 'HACKER NEWS'; }
}

export default function StoryCard({ item, index, featured = false }: { item: HNItem; index: number; featured?: boolean }) {
  const scheme = useColorScheme();
  const c = getPalette(scheme);
  const [saved, setSaved] = useState(false);
  const refreshBookmark = useCallback(() => {
    let active = true;
    void isBookmarked(item.id).then((value) => { if (active) setSaved(value); });
    return () => { active = false; };
  }, [item.id]);
  useFocusEffect(refreshBookmark);
  async function toggleSaved() {
    if (saved) await removeBookmark(item.id);
    else await saveBookmark({ id: item.id, title: item.title ?? 'Untitled story', by: item.by, url: item.url, score: item.score, descendants: item.descendants, time: item.time, savedAt: Date.now() });
    setSaved(!saved);
  }

  const styles = StyleSheet.create({
    card: { backgroundColor: c.surface, paddingHorizontal: featured ? 18 : 20, paddingVertical: featured ? 18 : 15, borderBottomWidth: 1, borderBottomColor: c.rule, borderTopWidth: featured ? 3 : 0, borderTopColor: c.signal, flexDirection: 'row', alignItems: 'center', gap: 12 },
    copy: { flex: 1, minWidth: 0 },
    topline: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 },
    index: { color: c.signalDim, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, minWidth: 20 },
    domain: { flex: 1, color: c.muted, fontSize: 8, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
    bookmark: { color: c.muted, fontSize: 19, lineHeight: 22, paddingHorizontal: 2 },
    bookmarked: { color: c.signalDim },
    title: { color: c.ink, fontSize: featured ? 21 : 15, lineHeight: featured ? 26 : 21, fontWeight: '700', letterSpacing: featured ? -0.8 : -0.3 },
    meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 9 },
    points: { color: c.signalDim, fontSize: 9, fontWeight: '800' },
    dot: { color: c.faint, fontSize: 11 },
    metaText: { color: c.muted, fontSize: 9 },
  });

  return <Pressable style={({ pressed }) => [styles.card, pressed && { backgroundColor: c.surfaceRaised }]} onPress={() => router.push({ pathname: '/story/[id]', params: { id: String(item.id) } })} accessibilityRole="button" accessibilityLabel={`Open story ${item.title ?? 'Untitled story'}`}>
    <View style={styles.copy}>
      <View style={styles.topline}>
        <Text style={styles.index}>{String(index + 1).padStart(2, '0')}</Text>
        <Text style={styles.domain} numberOfLines={1}>{domainFor(item)}</Text>
        <Pressable onPress={(event) => { event.stopPropagation(); void toggleSaved(); }} hitSlop={12} accessibilityRole="button" accessibilityLabel={saved ? 'Remove bookmark' : 'Bookmark story'}>
          <Text style={[styles.bookmark, saved && styles.bookmarked]}>{saved ? '◆' : '◇'}</Text>
        </Pressable>
      </View>
      <Text style={styles.title} numberOfLines={featured ? 3 : 4}>{item.title ?? 'Untitled story'}</Text>
      <View style={styles.meta}>
        <Text style={styles.points}>{item.score ?? 0} pts</Text><Text style={styles.dot}>·</Text>
        <Text style={styles.metaText}>{item.descendants ?? 0} comments</Text><Text style={styles.dot}>·</Text>
        <Text style={styles.metaText}>{item.by ?? 'unknown'} · {age(item.time)}</Text>
      </View>
    </View>
    <ArticleThumbnail url={item.url} title={item.title ?? 'Untitled story'} variant={featured ? 'feature' : 'row'} />
  </Pressable>;
}
