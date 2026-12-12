import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform } from 'react-native';

export default function TabLayout() {
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#f36b32', tabBarInactiveTintColor: '#8d857a', tabBarStyle: { backgroundColor: '#fffefa', borderTopColor: '#e8e2d8', height: Platform.OS === 'ios' ? 84 : 64, paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 24 : 8 }, tabBarLabelStyle: { fontSize: 10, fontWeight: '600' } }}>
    <Tabs.Screen name="index" options={{ title: 'Stories', tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'newspaper', android: 'article', web: 'article' }} tintColor={color} size={21} /> }} />
    <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} tintColor={color} size={21} /> }} />
    <Tabs.Screen name="saved" options={{ title: 'Saved', tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'bookmark', android: 'bookmark', web: 'bookmark' }} tintColor={color} size={21} /> }} />
  </Tabs>;
}
