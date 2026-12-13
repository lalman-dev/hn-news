import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform, useColorScheme } from 'react-native';
import { getPalette } from '@/constants/Colors';

export default function TabLayout() {
  const c = getPalette(useColorScheme());
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: c.ink,
      tabBarInactiveTintColor: c.muted,
      tabBarHideOnKeyboard: true,
      tabBarStyle: {
        backgroundColor: c.surface,
        borderTopColor: c.rule,
        borderTopWidth: 1,
        height: Platform.OS === 'ios' ? 86 : 68,
        paddingTop: 8,
        paddingBottom: Platform.OS === 'ios' ? 25 : 7,
        elevation: 0,
      },
      tabBarLabelStyle: { fontSize: 9, fontWeight: '700', letterSpacing: 0.25, marginTop: 2 },
      tabBarIconStyle: { marginTop: 1 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Stories', tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'newspaper', android: 'article', web: 'article' }} tintColor={color} size={21} /> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} tintColor={color} size={21} /> }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved', tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'bookmark', android: 'bookmark', web: 'bookmark' }} tintColor={color} size={21} /> }} />
    </Tabs>
  );
}
