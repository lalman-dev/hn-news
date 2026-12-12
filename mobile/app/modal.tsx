import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AboutScreen() {
  const router = useRouter();
  return <SafeAreaView style={styles.safe}>
    <Stack.Screen options={{ title: 'About HN Portal', presentation: 'modal' }} />
    <View style={styles.content}>
      <Text style={styles.kicker}>A BETTER WAY TO READ</Text>
      <Text style={styles.title}>Hacker<Text style={styles.accent}>News</Text>.</Text>
      <Text style={styles.body}>A focused, native-first reader for the Hacker News community. Browse the front page, explore conversations, search the archive and save stories for later.</Text>
      <Text style={styles.note}>Stories and discussions are provided by the public Hacker News and Algolia APIs. Saved stories remain on this device.</Text>
      <Pressable style={styles.button} onPress={() => router.back()}><Text style={styles.buttonText}>Back to stories</Text></Pressable>
    </View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: '#f6f3ed' }, content: { flex: 1, justifyContent: 'center', padding: 28 }, kicker: { color: '#f36b32', fontSize: 9, fontWeight: '800', letterSpacing: 1.6 }, title: { color: '#24211d', fontSize: 34, fontWeight: '800', letterSpacing: -1.4, marginTop: 8 }, accent: { color: '#f36b32' }, body: { color: '#514b42', fontSize: 15, lineHeight: 24, marginTop: 20 }, note: { color: '#827b70', fontSize: 12, lineHeight: 19, marginTop: 16 }, button: { backgroundColor: '#f36b32', borderRadius: 9, padding: 14, alignItems: 'center', marginTop: 30 }, buttonText: { color: '#fff', fontSize: 12, fontWeight: '800' } });
