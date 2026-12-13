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
        <View>
          <Text style={styles.kicker}>THE DAILY SIGNAL / HACKER NEWS</Text>
          <Text style={styles.brand}>Hacker<Text style={styles.brandAccent}>News</Text><Text style={styles.period}>.</Text></Text>
        </View>
        <View style={styles.live}><View style={styles.liveDot} /><Text style={styles.liveText}>LIVE</Text></View>
      </View>
      <View style={styles.intro}>
        <Text style={styles.introEyebrow}>A BETTER WAY TO KEEP UP</Text>
        <Text style={styles.introTitle}>Ideas move{ '\\n' }everything.</Text>
        <Text style={styles.introSub}>The conversations shaping technology, from the people building it.</Text>
      </View>
      <View style={styles.tabs}>
        {feeds.map((feedOption) => (
          <Pressable key={feedOption.value} onPress={() => setKind(feedOption.value)} style={[styles.feedTab, kind === feedOption.value && styles.feedTabActive]}>
            <Text style={[styles.feedLabel, kind === feedOption.value && styles.feedLabelActive]}>{feedOption.label}</Text>
          </Pressable>
        ))}
      </View>
      {feed.isError ? <View style={styles.state}><Text style={styles.stateTitle}>{feed.items.length ? 'You’re viewing cached stories' : 'Couldn’t load this feed'}</Text><Text style={styles.stateText}>{describeError(feed.error)}</Text><Pressable style={styles.retry} onPress={() => void feed.refetch()}><Text style={styles.retryText}>Try again</Text></Pressable></View> : null}
      {feed.isPending ? <View style={styles.loading}><ActivityIndicator color="#8fbf36" /><Text style={styles.stateText}>Loading stories…</Text></View> : null}
      {!feed.isPending && !feed.isError && feed.items.length === 0 ? <View style={styles.state}><Text style={styles.stateTitle}>Nothing here yet</Text><Text style={styles.stateText}>Pull down to refresh this feed.</Text></View> : null}
      <FlatList
        data={feed.items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item, index }) => <StoryCard item={item} index={index} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={feed.isRefreshing} onRefresh={() => void feed.refresh()} tintColor="#8fbf36" />}
        onEndReached={() => { if (feed.hasNextPage && !feed.isFetchingNextPage) void feed.fetchNextPage(); }}
        onEndReachedThreshold={0.55}
        ListFooterComponent={feed.isFetchingNextPage ? <ActivityIndicator style={{ padding: 22 }} color="#8fbf36" /> : <Text style={styles.footer}>{feed.hasNextPage ? 'KEEP SCROLLING FOR MORE' : 'YOU’RE ALL CAUGHT UP'}</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f3f5ef' },
  header: { paddingHorizontal: 22, paddingTop: 10, paddingBottom: 17, borderBottomWidth: 1, borderBottomColor: '#dce4d9', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { color: '#718077', fontSize: 8, fontWeight: '800', letterSpacing: 1.35, marginBottom: 6 },
  brand: { color: '#17251f', fontSize: 25, fontWeight: '800', letterSpacing: -1.3 },
  brandAccent: { color: '#718077' },
  period: { color: '#8fbf36' },
  live: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: '#dce4d9', borderRadius: 3, paddingHorizontal: 10, paddingVertical: 7 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#8fbf36' },
  liveText: { color: '#3d5047', fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  intro: { paddingHorizontal: 22, paddingTop: 26, paddingBottom: 22 },
  introEyebrow: { color: '#718077', fontSize: 8, fontWeight: '800', letterSpacing: 1.5, marginBottom: 12 },
  introTitle: { color: '#17251f', fontSize: 43, lineHeight: 43, fontWeight: '700', letterSpacing: -2.5 },
  introSub: { color: '#718077', fontSize: 12, lineHeight: 19, marginTop: 12, maxWidth: 290 },
  tabs: { flexDirection: 'row', paddingHorizontal: 14, gap: 3, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#dce4d9', backgroundColor: '#fbfcf8' },
  feedTab: { paddingHorizontal: 9, paddingVertical: 13, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  feedTabActive: { borderBottomColor: '#8fbf36' },
  feedLabel: { color: '#8b9a8d', fontSize: 11, fontWeight: '600' },
  feedLabelActive: { color: '#17251f', fontWeight: '800' },
  list: { paddingBottom: 30 },
  loading: { padding: 30, alignItems: 'center', gap: 12 },
  state: { margin: 20, padding: 20, backgroundColor: '#fbfcf8', borderWidth: 1, borderColor: '#dce4d9', borderRadius: 4, alignItems: 'flex-start' },
  stateTitle: { color: '#17251f', fontSize: 15, fontWeight: '700' },
  stateText: { color: '#718077', fontSize: 12, lineHeight: 18, marginTop: 6 },
  retry: { backgroundColor: '#17251f', borderRadius: 3, paddingHorizontal: 14, paddingVertical: 10, marginTop: 14 },
  retryText: { color: '#c5f36b', fontSize: 11, fontWeight: '800' },
  footer: { color: '#a9b5aa', textAlign: 'center', fontSize: 8, fontWeight: '700', letterSpacing: 1.3, paddingVertical: 25 },
});
