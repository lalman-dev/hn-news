import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StoryCard from '@/components/StoryCard';
import { useStoryFeed } from '@/lib/hn/hooks';
import { describeError } from '@/lib/hn/http';
import type { FeedKind } from '@/lib/hn/types';
import { getPalette } from '@/constants/Colors';

const feeds: { label: string; value: FeedKind }[] = [
  { label: 'Top', value: 'top' }, { label: 'New', value: 'new' }, { label: 'Best', value: 'best' },
  { label: 'Ask HN', value: 'ask' }, { label: 'Show HN', value: 'show' }, { label: 'Jobs', value: 'jobs' },
];

export default function HomeScreen() {
  const [kind, setKind] = useState<FeedKind>('top');
  const feed = useStoryFeed(kind);
  const scheme = useColorScheme();
  const c = getPalette(scheme);
  const lead = feed.items[0];
  const remaining = useMemo(() => feed.items.slice(1), [feed.items]);

  const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.paper },
    header: { minHeight: 72, paddingHorizontal: 20, paddingTop: 9, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: c.rule, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    brandRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    brandMark: { backgroundColor: c.signal, paddingHorizontal: 6, paddingVertical: 4, color: '#17251f', fontSize: 17, fontWeight: '900', letterSpacing: -0.8 },
    slash: { color: c.faint, fontSize: 18, fontWeight: '400' },
    brand: { color: c.ink, fontSize: 18, fontWeight: '800', letterSpacing: -0.8 },
    live: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: c.rule, borderRadius: 3, paddingHorizontal: 10, paddingVertical: 7 },
    liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: c.signalDim },
    liveText: { color: c.ink2, fontSize: 8, fontWeight: '800', letterSpacing: 1.1 },
    masthead: { paddingHorizontal: 20, paddingTop: 25, paddingBottom: 21, borderBottomWidth: 1, borderBottomColor: c.ink },
    eyebrow: { color: c.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1.35, marginBottom: 14 },
    slashAccent: { color: c.signalDim },
    title: { color: c.ink, fontSize: 48, lineHeight: 47, fontWeight: '800', letterSpacing: -3.1 },
    titleSecond: { color: c.muted },
    deck: { color: c.muted, fontSize: 12, lineHeight: 19, marginTop: 12, maxWidth: 310 },
    tabsShell: { borderBottomWidth: 1, borderColor: c.rule, backgroundColor: c.surface },
    tabs: { paddingHorizontal: 12, gap: 4 },
    tab: { minWidth: 53, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 13, borderBottomWidth: 2, borderBottomColor: 'transparent' },
    tabActive: { borderBottomColor: c.signalDim },
    tabText: { color: c.muted, fontSize: 10, fontWeight: '600' },
    tabTextActive: { color: c.ink, fontWeight: '800' },
    sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 11 },
    sectionLabel: { color: c.ink2, fontSize: 8, fontWeight: '900', letterSpacing: 1.1 },
    sectionCount: { color: c.faint, fontSize: 8, fontWeight: '700', letterSpacing: 0.8 },
    loading: { padding: 28, alignItems: 'center', gap: 10 },
    state: { margin: 18, padding: 18, backgroundColor: c.surface, borderWidth: 1, borderColor: c.rule, alignItems: 'flex-start' },
    stateTitle: { color: c.ink, fontSize: 15, fontWeight: '700' },
    stateText: { color: c.muted, fontSize: 11, lineHeight: 17, marginTop: 6 },
    retry: { backgroundColor: c.ink, paddingHorizontal: 14, paddingVertical: 10, marginTop: 13 },
    retryText: { color: c.signal, fontSize: 10, fontWeight: '800' },
    footer: { borderTopWidth: 1, borderTopColor: c.rule, marginTop: 24, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 24, gap: 8 },
    footerLine: { color: c.muted, fontSize: 10 },
    footerCredit: { color: c.ink2, fontSize: 10, fontWeight: '700' },
    footerStack: { color: c.faint, fontSize: 7, fontWeight: '800', letterSpacing: 0.65, lineHeight: 13 },
  });

  const listHeader = <View>
    <View style={styles.header}>
      <View>
        <View style={styles.brandRow}><Text style={styles.brandMark}>HN</Text><Text style={styles.slash}>/</Text><Text style={styles.brand}>PORTAL</Text></View>
      </View>
      <View style={styles.live}><View style={styles.liveDot} /><Text style={styles.liveText}>LIVE</Text></View>
    </View>
    <View style={styles.masthead}>
      <Text style={styles.eyebrow}>THE DAILY SIGNAL <Text style={styles.slashAccent}>/</Text> TECHNOLOGY, IDEAS &amp; CULTURE</Text>
      <Text style={styles.title}>Ideas move{'\n'}<Text style={styles.titleSecond}>everything.</Text></Text>
      <Text style={styles.deck}>A considered view of what builders, thinkers and curious minds are talking about today.</Text>
    </View>
    <View style={styles.tabsShell}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
        {feeds.map((option) => <Pressable key={option.value} onPress={() => setKind(option.value)} style={[styles.tab, kind === option.value && styles.tabActive]} accessibilityRole="tab" accessibilityState={{ selected: kind === option.value }}><Text style={[styles.tabText, kind === option.value && styles.tabTextActive]}>{option.label}</Text></Pressable>)}
      </ScrollView>
    </View>
    <View style={styles.sectionHead}><Text style={styles.sectionLabel}>WHAT’S MOVING</Text><Text style={styles.sectionCount}>{String(feed.items.length).padStart(2, '0')} STORIES</Text></View>
    {feed.isError ? <View style={styles.state}><Text style={styles.stateTitle}>{feed.items.length ? 'Showing available stories' : 'Couldn’t load this feed'}</Text><Text style={styles.stateText}>{describeError(feed.error)}</Text><Pressable style={styles.retry} onPress={() => void feed.refetch()}><Text style={styles.retryText}>TRY AGAIN</Text></Pressable></View> : null}
    {feed.isPending ? <View style={styles.loading}><ActivityIndicator color={c.signalDim} /><Text style={styles.stateText}>Gathering the latest stories…</Text></View> : null}
    {!feed.isPending && !feed.isError && feed.items.length === 0 ? <View style={styles.state}><Text style={styles.stateTitle}>Nothing here yet</Text><Text style={styles.stateText}>Pull down to refresh this feed.</Text></View> : null}
    {lead && !feed.isPending ? <View><View style={styles.sectionHead}><Text style={styles.sectionLabel}>EDITOR’S SIGNAL</Text><Text style={styles.sectionCount}>01 / FEATURED</Text></View><StoryCard item={lead} index={0} featured /></View> : null}
  </View>;

  return <SafeAreaView style={styles.safe} edges={['top']}>
    <FlatList
      data={remaining}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item, index }) => <StoryCard item={item} index={index + 1} />}
      ListHeaderComponent={listHeader}
      ListFooterComponent={<View style={styles.footer}><Text style={styles.footerLine}>A considered reading experience for the curious.</Text><Text style={styles.footerCredit}>Made by Lalman ↗</Text><Text style={styles.footerStack}>BUILT WITH EXPO · REACT NATIVE · TYPESCRIPT</Text></View>}
      contentContainerStyle={{ paddingBottom: 18 }}
      refreshControl={<RefreshControl refreshing={feed.isRefreshing} onRefresh={() => void feed.refresh()} tintColor={c.signalDim} />}
      onEndReached={() => { if (feed.hasNextPage && !feed.isFetchingNextPage) void feed.fetchNextPage(); }}
      onEndReachedThreshold={0.55}
      ListEmptyComponent={feed.isFetchingNextPage ? <ActivityIndicator style={{ padding: 22 }} color={c.signalDim} /> : null}
    />
  </SafeAreaView>;
}
