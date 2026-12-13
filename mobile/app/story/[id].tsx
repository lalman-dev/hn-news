import { useMemo, useState, useEffect } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useItem, useItems } from '@/lib/hn/hooks';
import { describeError } from '@/lib/hn/http';
import type { HNItem } from '@/lib/hn/types';
import { isBookmarked, removeBookmark, saveBookmark } from '@/lib/bookmarks/storage';
import ArticleThumbnail from '@/components/ArticleThumbnail';
import { getPalette, type AppPalette } from '@/constants/Colors';

function plainText(value: string) {
  return value
    .replace(/<p\s*\/?>(?:\s*)/gi, '\n\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (_match, code: string) => {
      const value = code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : parseInt(code, 10);
      return Number.isFinite(value) ? String.fromCodePoint(value) : _match;
    })
    .replace(/[ \t]+/g, ' ').trim();
}

function getDomain(url?: string) {
  if (!url) return 'HACKER NEWS';
  try { return new URL(url).hostname.replace(/^www\./, '').toUpperCase(); }
  catch { return 'HACKER NEWS'; }
}

export default function StoryScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = useMemo(() => { const value = Number(rawId); return Number.isSafeInteger(value) && value > 0 ? value : undefined; }, [rawId]);
  const story = useItem(id);
  const [saved, setSaved] = useState(false);
  const scheme = useColorScheme();
  const c = getPalette(scheme);
  const styles = createStyles(c);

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
  if (story.isPending) return <SafeAreaView style={styles.safe}><Stack.Screen options={{ title: 'Story', headerShown: false }} /><View style={styles.loading}><ActivityIndicator color={c.signalDim} /><Text style={styles.muted}>Loading story and discussion…</Text></View></SafeAreaView>;
  if (!story.data || story.data.deleted || story.data.dead) return <SafeAreaView style={styles.safe}><Stack.Screen options={{ title: 'Story', headerShown: false }} /><View style={styles.error}><Text style={styles.errorTitle}>Story unavailable</Text><Text style={styles.muted}>{story.isError ? describeError(story.error) : 'This story may have been deleted or is no longer available.'}</Text><Pressable onPress={() => void story.refetch()} style={styles.retry}><Text style={styles.retryText}>Try again</Text></Pressable></View></SafeAreaView>;

  const item = story.data;
  const hasArticle = Boolean(item.url && /^https?:\/\//i.test(item.url));
  const isTextPost = Boolean(item.text);
  return <SafeAreaView style={styles.safe} edges={['top']}>
    <Stack.Screen options={{ title: 'Story', headerShown: false }} />
    <View style={styles.topBar}>
      <Pressable onPress={() => router.canGoBack() ? router.back() : router.replace('/')} hitSlop={12} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Go back">
        <Text style={styles.backArrow}>‹</Text><Text style={styles.backText}>STORIES</Text>
      </Pressable>
      <Text style={styles.topBrand}>HN<Text style={styles.topBrandAccent}> / </Text>PORTAL</Text>
    </View>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.storyPanel}>
        <View style={styles.panelTop}>
          <View style={styles.sourcePill}><View style={styles.sourceDot} /><Text style={styles.kicker}>{isTextPost ? 'COMMUNITY POST' : 'PUBLISHED STORY'}</Text></View>
          <Text style={styles.domain} numberOfLines={1}>{getDomain(item.url)}</Text>
        </View>
        {story.isError ? <Text style={styles.offlineNotice}>Showing the last cached version. Refresh when you’re back online.</Text> : null}
        <Text style={styles.title}>{item.title ?? 'Untitled story'}</Text>
        {hasArticle ? <View style={styles.articleImage}><ArticleThumbnail url={item.url} title={item.title ?? 'Untitled story'} variant="detail" /></View> : null}
        <View style={styles.metadata}>
          <Text style={styles.score}>{item.score ?? 0} POINTS</Text>
          <Text style={styles.metaDot}>·</Text>
          <Text style={styles.meta}>BY {item.by ?? 'UNKNOWN'}</Text>
          <Text style={styles.metaDot}>·</Text>
          <Text style={styles.meta}>{item.descendants ?? 0} COMMENTS</Text>
        </View>
        {isTextPost ? <View style={styles.postBody}><Text style={styles.storyText}>{plainText(item.text!)}</Text></View> : null}
        {hasArticle ? (
          <View style={styles.publisherCard}>
            <View style={styles.publisherMark}><Text style={styles.publisherMarkText}>{getDomain(item.url).slice(0, 1)}</Text></View>
            <View style={styles.publisherCopy}>
              <Text style={styles.publisherEyebrow}>ORIGINAL PUBLICATION</Text>
              <Text style={styles.publisherDomain} numberOfLines={1}>{getDomain(item.url)}</Text>
              <Text style={styles.publisherNote}>Continue reading at the source publication.</Text>
            </View>
            <Text style={styles.externalMark}>↗</Text>
          </View>
        ) : null}
        <View style={styles.actions}>
          {hasArticle ? <Pressable style={styles.primaryAction} onPress={() => void Linking.openURL(item.url!)}><Text style={styles.primaryText}>Read original article ↗</Text></Pressable> : null}
          <Pressable style={styles.secondaryAction} onPress={() => void toggleBookmark(item)}><Text style={styles.secondaryText}>{saved ? '◆ Saved' : '◇ Save'}</Text></Pressable>
          <Pressable style={styles.secondaryAction} onPress={() => void Share.share({ message: `${item.title ?? 'HN News story'}\nhttps://news.ycombinator.com/item?id=${item.id}` })}><Text style={styles.secondaryText}>Share ↗</Text></Pressable>
        </View>
      </View>

      <View style={styles.discussionHeading}>
        <View><Text style={styles.sectionEyebrow}>THE COMMUNITY</Text><Text style={styles.discussionTitle}>Discussion</Text></View>
        <View style={styles.countPill}><Text style={styles.discussionCount}>{item.descendants ?? 0}</Text><Text style={styles.countLabel}>COMMENTS</Text></View>
      </View>
      {item.kids?.length ? <CommentList ids={item.kids} depth={0} /> : (
        <View style={styles.emptyDiscussion}>
          <View style={styles.emptyRule} />
          <Text style={styles.emptyTitle}>A quiet thread.</Text>
          <Text style={styles.muted}>There are no comments yet. Open the original the original discussion to join when the conversation begins.</Text>
          <Pressable style={styles.discussionLink} onPress={() => void Linking.openURL(`https://news.ycombinator.com/item?id=${item.id}`)}>
            <Text style={styles.discussionLinkText}>OPEN HACKER NEWS DISCUSSION ↗</Text>
          </Pressable>
        </View>
      )}
      <Text style={styles.endNote}>HN NEWS  ·  BUILT FOR THE CURIOUS</Text>
    </ScrollView>
  </SafeAreaView>;
}

function CommentList({ ids, depth }: { ids: number[]; depth: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const c = getPalette(useColorScheme());
  const styles = createStyles(c);
  const queries = useItems(ids, expanded);
  const comments = queries.map((query) => query.data).filter((item): item is HNItem => Boolean(item && !item.deleted && !item.dead));
  const loading = expanded && queries.some((query) => query.isPending);
  if (!ids.length) return null;
  return <View style={[styles.commentGroup, depth > 0 && styles.nested]}>
    <Pressable style={styles.commentToggle} onPress={() => setExpanded(!expanded)}><Text style={styles.commentToggleText}>{expanded ? '− HIDE' : `＋ SHOW ${ids.length}`} {depth === 0 ? 'COMMENTS' : 'REPLIES'}</Text></Pressable>
    {expanded && (loading ? <ActivityIndicator color={c.signalDim} style={{ padding: 12 }} /> : comments.map((comment) => <Comment key={comment.id} item={comment} depth={depth} />))}
  </View>;
}

function Comment({ item, depth }: { item: HNItem; depth: number }) {
  const [open, setOpen] = useState(depth < 1);
  const c = getPalette(useColorScheme());
  const styles = createStyles(c);
  return <View style={styles.comment}>
    <View style={styles.commentMeta}><Text style={styles.commentAuthor}>{item.by ?? 'unknown'}</Text><Text style={styles.commentTime}>{new Date(item.time * 1000).toLocaleDateString()}</Text></View>
    {item.text ? <Text style={styles.commentBody}>{plainText(item.text)}</Text> : <Text style={styles.deleted}>[comment has no text]</Text>}
    {item.kids?.length ? <Pressable onPress={() => setOpen(!open)}><Text style={styles.replyLink}>{open ? 'Hide' : `View ${item.kids.length}`} replies</Text></Pressable> : null}
    {open && item.kids?.length ? <CommentList ids={item.kids} depth={depth + 1} /> : null}
  </View>;
}

function createStyles(c: AppPalette) {
  return StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.paper },
  topBar: { height: 54, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: c.rule },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40 },
  backArrow: { color: c.ink, fontSize: 27, lineHeight: 29, marginTop: -2 },
  backText: { color: c.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  topBrand: { color: c.ink, fontSize: 11, fontWeight: '900', letterSpacing: 0.7 },
  topBrandAccent: { color: c.signalDim },
  content: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 34 },
  storyPanel: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.rule, borderTopWidth: 3, borderTopColor: c.signal, paddingHorizontal: 18, paddingTop: 17, paddingBottom: 17 },
  panelTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  sourcePill: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  sourceDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: c.signalDim },
  kicker: { color: c.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1.15 },
  domain: { color: c.faint, fontSize: 8, fontWeight: '700', letterSpacing: 0.8, flexShrink: 1 },
  articleImage: { marginTop: 15, alignSelf: 'stretch' },
  title: { color: c.ink, fontSize: 27, lineHeight: 33, fontWeight: '800', letterSpacing: -1, marginTop: 19 },
  metadata: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7, marginTop: 13 },
  score: { color: c.signalDim, fontSize: 9, fontWeight: '900', letterSpacing: 0.4 },
  metaDot: { color: c.faint, fontSize: 12 },
  meta: { color: c.muted, fontSize: 9, fontWeight: '600' },
  postBody: { borderTopWidth: 1, borderTopColor: c.rule, marginTop: 18, paddingTop: 15 },
  storyText: { color: c.ink2, fontSize: 14, lineHeight: 23 },
  publisherCard: { flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderColor: c.rule, backgroundColor: c.surfaceRaised, padding: 11, marginTop: 19 },
  publisherMark: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', backgroundColor: c.ink },
  publisherMarkText: { color: c.signal, fontSize: 17, fontWeight: '800' },
  publisherCopy: { flex: 1 },
  publisherEyebrow: { color: c.faint, fontSize: 7, fontWeight: '800', letterSpacing: 1.1 },
  publisherDomain: { color: c.ink, fontSize: 11, fontWeight: '800', marginTop: 3 },
  publisherNote: { color: c.muted, fontSize: 9, marginTop: 3 },
  externalMark: { color: c.signalDim, fontSize: 18, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18 },
  primaryAction: { backgroundColor: c.signal, borderRadius: 5, paddingHorizontal: 13, paddingVertical: 11 },
  primaryText: { color: c.ink, fontSize: 10, fontWeight: '900', letterSpacing: 0.2 },
  secondaryAction: { borderWidth: 1, borderColor: c.rule, borderRadius: 5, paddingHorizontal: 12, paddingVertical: 10 },
  secondaryText: { color: c.ink2, fontSize: 10, fontWeight: '700' },
  discussionHeading: { borderBottomWidth: 1, borderBottomColor: c.rule, paddingTop: 25, paddingBottom: 12, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  sectionEyebrow: { color: c.faint, fontSize: 8, fontWeight: '800', letterSpacing: 1.25, marginBottom: 5 },
  discussionTitle: { color: c.ink, fontSize: 22, fontWeight: '800', letterSpacing: -0.6 },
  countPill: { alignItems: 'flex-end' },
  discussionCount: { color: c.ink, fontSize: 19, fontWeight: '700' },
  countLabel: { color: c.faint, fontSize: 7, fontWeight: '800', letterSpacing: 1 },
  emptyDiscussion: { paddingVertical: 23, paddingHorizontal: 3 },
  emptyRule: { width: 25, height: 3, backgroundColor: c.signal, marginBottom: 12 },
  emptyTitle: { color: c.ink, fontSize: 16, fontWeight: '700' },
  muted: { color: c.muted, fontSize: 12, lineHeight: 19, marginTop: 7 },
  discussionLink: { alignSelf: 'flex-start', marginTop: 17, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: c.signal },
  discussionLinkText: { color: c.ink2, fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
  commentGroup: { marginTop: 12 },
  nested: { marginLeft: 9, paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: c.rule },
  comment: { paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: c.rule },
  commentMeta: { flexDirection: 'row', gap: 9, alignItems: 'center' },
  commentAuthor: { color: c.signalDim, fontSize: 10, fontWeight: '800' },
  commentTime: { color: c.faint, fontSize: 9 },
  commentBody: { color: c.ink2, fontSize: 12, lineHeight: 19, marginTop: 8 },
  deleted: { color: c.faint, fontSize: 11, fontStyle: 'italic', marginTop: 8 },
  replyLink: { color: c.blue, fontSize: 10, fontWeight: '700', marginTop: 9 },
  commentToggle: { paddingVertical: 7 },
  commentToggleText: { color: c.blue, fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  offlineNotice: { color: c.blue, backgroundColor: c.surfaceRaised, padding: 10, borderRadius: 4, fontSize: 11, lineHeight: 16, marginTop: 12 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  error: { flex: 1, justifyContent: 'center', padding: 24 },
  errorTitle: { color: c.ink, fontSize: 19, fontWeight: '800' },
  retry: { backgroundColor: c.ink, alignSelf: 'flex-start', borderRadius: 4, paddingHorizontal: 15, paddingVertical: 10, marginTop: 15 },
  retryText: { color: c.signal, fontSize: 11, fontWeight: '800' },
  endNote: { color: c.faint, textAlign: 'center', fontSize: 7, fontWeight: '800', letterSpacing: 1.1, paddingTop: 28 },
});
}
