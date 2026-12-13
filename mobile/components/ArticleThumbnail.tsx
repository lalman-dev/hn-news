import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { getPalette } from '@/constants/Colors';

type Preview = { image?: string | null; siteName?: string | null };
const WEB_BASE = (process.env.EXPO_PUBLIC_HN_NEWS_WEB_URL || 'https://hn-news-two.vercel.app').replace(/\/$/, '');

function getDomain(url?: string) {
  if (!url) return 'HACKER NEWS';
  try { return new URL(url).hostname.replace(/^www\./, '').toUpperCase(); }
  catch { return 'HACKER NEWS'; }
}

export default function ArticleThumbnail({ url, title, variant = 'row' }: { url?: string; title: string; variant?: 'row' | 'feature' | 'detail' }) {
  const scheme = useColorScheme();
  const c = getPalette(scheme);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [failed, setFailed] = useState(false);
  const domain = preview?.siteName?.toUpperCase() || getDomain(url);

  useEffect(() => {
    if (!url || !/^https?:\/\//i.test(url)) return;
    const controller = new AbortController();
    fetch(`${WEB_BASE}/api/article-preview?url=${encodeURIComponent(url)}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() as Promise<Preview> : null)
      .then((data) => { if (!controller.signal.aborted && data) setPreview(data); })
      .catch(() => undefined);
    return () => controller.abort();
  }, [url]);

  const image = preview?.image && !failed ? preview.image : null;
  const styles = StyleSheet.create({
    frame: { width: variant === 'detail' ? '100%' : variant === 'feature' ? 104 : 76, height: variant === 'detail' ? 188 : variant === 'feature' ? 112 : 68, overflow: 'hidden', backgroundColor: c.surfaceRaised, borderWidth: 1, borderColor: c.rule, justifyContent: 'center' },
    image: { width: '100%', height: '100%' },
    fallback: { flex: 1, padding: variant === 'detail' ? 16 : variant === 'feature' ? 15 : 8, justifyContent: 'space-between' },
    mark: { color: c.signalDim, fontSize: variant === 'detail' ? 30 : variant === 'feature' ? 28 : 16, fontWeight: '900', letterSpacing: -1 },
    domain: { color: c.muted, fontSize: variant === 'detail' ? 9 : variant === 'feature' ? 8 : 6, fontWeight: '800', letterSpacing: 0.8 },
    title: { color: c.ink2, fontSize: variant === 'detail' ? 12 : variant === 'feature' ? 11 : 7, lineHeight: variant === 'detail' ? 16 : variant === 'feature' ? 14 : 9, fontWeight: '600' },
  });

  return <View style={styles.frame} accessibilityLabel={image ? `Article image: ${title}` : `Publisher preview for ${domain}`}>
    {image ? <Image source={{ uri: image }} style={styles.image} resizeMode="cover" onError={() => setFailed(true)} /> : (
      <View style={styles.fallback}>
        <Text style={styles.mark}>HN<Text style={{ color: c.signal }}>·</Text></Text>
        <Text style={styles.domain} numberOfLines={1}>{domain}</Text>
        {variant !== 'row' ? <Text style={styles.title} numberOfLines={2}>{title}</Text> : null}
      </View>
    )}
  </View>;
}
