import { useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useItem, useItems } from '@/lib/hn/hooks';
import { describeError } from '@/lib/hn/http';
import type { HNItem } from '@/lib/hn/types';
import { isBookmarked, removeBookmark, saveBookmark } from '@/lib/bookmarks/storage';
import { useEffect } from 'react';

function plainText(value: string) {
  return value.replace(/<p\s*\/?>/gi, '\n\n').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function StoryScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = useMemo(() => { const value = Number(rawId); return Number.isSafeInteger(value) && value > 0 ? value : undefined; }, [rawId]);
  const story = useItem(id);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!id) return;
    let active = true;
    void isBookmarked(id).then((value) => { if (active) setSaved(value); });
    return () => { active = false; };
  }, [id]);

  async function toggleBookmark(item: HNItem) {
    if (saved) await removeBookmark(item.id);
    else await saveBookmark({ id: item.id, title: item.title ?? 'Untitled story', by: item.by, url: item.url, score: item.score, descendants: item.descendants, time: item.time, savedAt: Date.now() });
    setSaved(!saved);
  }

  if (!id) return <SafeAreaView style={styles.safe}><Text style={styles.errorTitle}>Invalid story link</Text></SafeAreaView>;
  if (story.isPending) return <SafeAreaView style={styles.safe}><Stack.Screen options={{ title: 'Story' }} /><View style={styles.loading}><ActivityIndicator color="#f36b32" /><Text style={styles.muted}>Loading story and discussion…</Text></View></SafeAreaView>;
  if (!story.data || story.data.deleted || story.data.dead) return <SafeAreaView style={styles.safe}><Stack.Screen options={{ title: 'Story' }} /><View style={styles.error}><Text style={styles.errorTitle}>Story unavailable</Text><Text style={styles.muted}>{story.isError ? describeError(story.error) : 'This story may have been deleted or is no longer available.'}</Text><Pressable onPress={() => void story.refetch()} style={styles.retry}><Text style={styles.retryText}>Try again</Text></Pressable></View></SafeAreaView>;

  const item = story.data;
  return <SafeAreaView style={styles.safe} edges={['top']}>
    <Stack.Screen options={{ title: 'Story', headerShown: false }} />
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>HACKER NEWS / DISCUSSION</Text>
      {story.isError ? <Text style={styles.offlineNotice}>Showing the last cached version. Refresh when you’re back online.</Text> : null}
      <Text style={styles.title}>{item.title ?? 'Untitled story'}</Text>
      <Text style={styles.meta}>{item.score ?? 0} points  ·  by {item.by ?? 'unknown'}  ·  {item.descendants ?? 0} comments</Text>
      {item.text ? <Text style={styles.storyText}>{plainText(item.text)}</Text> : null}
      <View style={styles.actions}>
        {item.url && /^https?:\/\//i.test(item.url) ? <Pressable style={styles.primaryAction} onPress={() => void Linking.openURL(item.url!)}><Text style={styles.primaryText}>Read article ↗</Text></Pressable> : null}
        <Pressable style={styles.secondaryAction} onPress={() => void toggleBookmark(item)}><Text style={styles.secondaryText}>{saved ? '◆ Saved' : '◇ Save'}</Text></Pressable>
        <Pressable style={styles.secondaryAction} onPress={() => void Share.share({ message: `${item.title ?? 'Hacker News story'}\nhttps://news.ycombinator.com/item?id=${item.id}` })}><Text style={styles.secondaryText}>Share ↗</Text></Pressable>
      </View>
      <View style={styles.discussionHeader}><Text style={styles.discussionTitle}>Discussion</Text><Text style={styles.discussionCount}>{item.descendants ?? 0} comments</Text></View>
      {item.kids?.length ? <CommentList ids={item.kids} depth={0} /> : <Text style={styles.muted}>No comments yet. Be the first to join the discussion on Hacker News.</Text>}
    </ScrollView>
  </SafeAreaView>;
}

function CommentList({ ids, depth }: { ids: number[]; depth: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const queries = useItems(ids, expanded);
  const comments = queries.map((query) => query.data).filter((item): item is HNItem => Boolean(item && !item.deleted && !item.dead));
  const loading = expanded && queries.some((query) => query.isPending);
  if (!ids.length) return null;
  return <View style={[styles.commentGroup, depth > 0 && styles.nested]}>
    <Pressable style={styles.commentToggle} onPress={() => setExpanded(!expanded)}><Text style={styles.commentToggleText}>{expanded ? '− Hide' : `＋ Show ${ids.length}`} {depth === 0 ? 'comments' : 'replies'}</Text></Pressable>
    {expanded && (loading ? <ActivityIndicator color="#f36b32" style={{ padding: 12 }} /> : comments.map((comment) => <Comment key={comment.id} item={comment} depth={depth} />))}
  </View>;
}

function Comment({ item, depth }: { item: HNItem; depth: number }) {
  const [open, setOpen] = useState(depth < 1);
  return <View style={styles.comment}>
    <View style={styles.commentMeta}><Text style={styles.commentAuthor}>{item.by ?? 'unknown'}</Text><Text style={styles.commentTime}>{new Date(item.time * 1000).toLocaleDateString()}</Text></View>
    {item.text ? <Text style={styles.commentBody}>{plainText(item.text)}</Text> : <Text style={styles.deleted}>[comment has no text]</Text>}
    {item.kids?.length ? <Pressable onPress={() => setOpen(!open)}><Text style={styles.replyLink}>{open ? 'Hide' : `View ${item.kids.length}`} replies</Text></Pressable> : null}
    {open && item.kids?.length ? <CommentList ids={item.kids} depth={depth + 1} /> : null}
  </View>;
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: '#f6f3ed' }, content: { padding: 20, paddingBottom: 48 }, kicker: { color: '#f36b32', fontSize: 9, fontWeight: '800', letterSpacing: 1.5, marginTop: 12 }, title: { color: '#24211d', fontSize: 25, lineHeight: 32, fontWeight: '800', letterSpacing: -0.8, marginTop: 12 }, meta: { color: '#827b70', fontSize: 11, marginTop: 12, lineHeight: 17 }, storyText: { color: '#514b42', fontSize: 14, lineHeight: 23, marginTop: 20 }, actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 20, marginBottom: 28 }, primaryAction: { backgroundColor: '#f36b32', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 11 }, primaryText: { color: '#fff', fontSize: 11, fontWeight: '800' }, secondaryAction: { borderWidth: 1, borderColor: '#e3dcd0', borderRadius: 8, paddingHorizontal: 13, paddingVertical: 10 }, secondaryText: { color: '#5e574d', fontSize: 11, fontWeight: '700' }, discussionHeader: { borderTopWidth: 1, borderTopColor: '#e5ded3', paddingTop: 18, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }, discussionTitle: { color: '#24211d', fontSize: 19, fontWeight: '800', letterSpacing: -0.4 }, discussionCount: { color: '#827b70', fontSize: 10 }, commentGroup: { marginTop: 12 }, nested: { marginLeft: 10, paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: '#e5ded3' }, comment: { paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#e9e4dc' }, commentMeta: { flexDirection: 'row', gap: 9, alignItems: 'center' }, commentAuthor: { color: '#f36b32', fontSize: 10, fontWeight: '800' }, commentTime: { color: '#aaa195', fontSize: 9 }, commentBody: { color: '#514b42', fontSize: 12, lineHeight: 19, marginTop: 8 }, deleted: { color: '#aaa195', fontSize: 11, fontStyle: 'italic', marginTop: 8 }, replyLink: { color: '#a85a37', fontSize: 10, fontWeight: '700', marginTop: 9 }, commentToggle: { paddingVertical: 7 }, offlineNotice: { color: "#a85a37", backgroundColor: "#f5e9df", padding: 10, borderRadius: 7, fontSize: 11, lineHeight: 16, marginTop: 12 }, commentToggleText: { color: '#a85a37', fontSize: 10, fontWeight: '800' }, loading: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 }, muted: { color: '#827b70', fontSize: 12, lineHeight: 18, marginTop: 8 }, error: { flex: 1, justifyContent: 'center', padding: 24 }, errorTitle: { color: '#24211d', fontSize: 19, fontWeight: '800' }, retry: { backgroundColor: '#f36b32', alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 15, paddingVertical: 10, marginTop: 15 }, retryText: { color: '#fff', fontSize: 11, fontWeight: '800' } });
