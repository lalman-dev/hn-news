import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StoryCard from '@/components/StoryCard';
import { useStoryFeed } from '@/lib/hn/hooks';
import { describeError } from '@/lib/hn/http';
import type { FeedKind } from '@/lib/hn/types';

const feeds: { label: string; value: FeedKind }[] = [
  { label: 'Top', value: 'top' }, { label: 'New', value: 'new' }, { label: 'Best', value: 'best' },
  { label: 'Ask', value: 'ask' }, { label: 'Show', value: 'show' }, { label: 'Jobs', value: 'jobs' },
];

export default function HomeScreen() {
  const [kind, setKind] = useState<FeedKind>('top');
  const feed = useStoryFeed(kind);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View><Text style={styles.kicker}>THE FRONT PAGE</Text><Text style={styles.brand}>Hacker<Text style={styles.brandAccent}>News</Text><Text style={styles.period}>.</Text></Text></View>
        <View style={styles.live}><View style={styles.liveDot} /><Text style={styles.liveText}>LIVE FEED</Text></View>
      </View>
      <View style={styles.intro}><Text style={styles.introTitle}>Stories worth your attention.</Text><Text style={styles.introSub}>A quieter way to keep up with what matters in tech.</Text></View>
      <View style={styles.tabs}>
        {feeds.map((feedOption) => <Pressable key={feedOption.value} onPress={() => setKind(feedOption.value)} style={[styles.feedTab, kind === feedOption.value && styles.feedTabActive]}><Text style={[styles.feedLabel, kind === feedOption.value && styles.feedLabelActive]}>{feedOption.label}</Text></Pressable>)}
      </View>
      {feed.isError ? <View style={styles.state}><Text style={styles.stateTitle}>{feed.items.length ? "You’re viewing cached stories" : "Couldn’t load this feed"}</Text><Text style={styles.stateText}>{describeError(feed.error)}</Text><Pressable style={styles.retry} onPress={() => void feed.refetch()}><Text style={styles.retryText}>Try again</Text></Pressable></View> : null}
      {feed.isPending ? <View style={styles.loading}><ActivityIndicator color="#f36b32" /><Text style={styles.stateText}>Loading stories…</Text></View> : null}
      {!feed.isPending && !feed.isError && feed.items.length === 0 ? <View style={styles.state}><Text style={styles.stateTitle}>Nothing here yet</Text><Text style={styles.stateText}>Pull down to refresh this feed.</Text></View> : null}
      <FlatList data={feed.items} keyExtractor={(item) => String(item.id)} renderItem={({ item, index }) => <StoryCard item={item} index={index} />} contentContainerStyle={styles.list} refreshControl={<RefreshControl refreshing={feed.isRefreshing} onRefresh={() => void feed.refresh()} tintColor="#f36b32" />} onEndReached={() => { if (feed.hasNextPage && !feed.isFetchingNextPage) void feed.fetchNextPage(); }} onEndReachedThreshold={0.55} ListFooterComponent={feed.isFetchingNextPage ? <ActivityIndicator style={{ padding: 22 }} color="#f36b32" /> : <Text style={styles.footer}>{feed.hasNextPage ? 'KEEP SCROLLING FOR MORE' : 'YOU’RE ALL CAUGHT UP'}</Text>} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: '#f6f3ed' }, header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 17, borderBottomWidth: 1, borderBottomColor: '#e8e2d8', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, kicker: { color: '#8b8378', fontSize: 9, fontWeight: '800', letterSpacing: 1.8, marginBottom: 4 }, brand: { color: '#24211d', fontSize: 27, fontWeight: '800', letterSpacing: -1.2 }, brandAccent: { color: '#f36b32' }, period: { color: '#f36b32' }, live: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#e8e2d8', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7 }, liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4b9b70' }, liveText: { color: '#777064', fontSize: 9, fontWeight: '800', letterSpacing: 1 }, intro: { paddingHorizontal: 20, paddingTop: 19, paddingBottom: 17 }, introTitle: { color: '#28241e', fontSize: 19, fontWeight: '700', letterSpacing: -0.5 }, introSub: { color: '#837b70', fontSize: 12, marginTop: 5 }, tabs: { flexDirection: 'row', paddingHorizontal: 14, gap: 4, borderBottomWidth: 1, borderBottomColor: '#e8e2d8' }, feedTab: { paddingHorizontal: 9, paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: 'transparent' }, feedTabActive: { borderBottomColor: '#f36b32' }, feedLabel: { color: '#8b8378', fontSize: 12, fontWeight: '600' }, feedLabelActive: { color: '#24211d' }, list: { paddingBottom: 30 }, loading: { padding: 30, alignItems: 'center', gap: 12 }, state: { margin: 20, padding: 20, backgroundColor: '#fffefa', borderRadius: 12, alignItems: 'flex-start' }, stateTitle: { color: '#24211d', fontSize: 15, fontWeight: '700' }, stateText: { color: '#827b70', fontSize: 12, lineHeight: 18, marginTop: 6 }, retry: { backgroundColor: '#f36b32', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 9, marginTop: 14 }, retryText: { color: '#fff', fontSize: 12, fontWeight: '700' }, footer: { color: '#aaa296', textAlign: 'center', fontSize: 9, fontWeight: '700', letterSpacing: 1.3, paddingVertical: 25 } });
