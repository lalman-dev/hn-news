import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#17251f',
        tabBarInactiveTintColor: '#8b9a8d',
        tabBarStyle: {
          backgroundColor: '#fbfcf8',
          borderTopColor: '#dce4d9',
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingTop: 10,
          paddingBottom: Platform.OS === 'ios' ? 27 : 9,
          elevation: 0,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          letterSpacing: 0.25,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Stories', tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'newspaper', android: 'article', web: 'article' }} tintColor={color} size={21} /> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} tintColor={color} size={21} /> }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved', tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'bookmark', android: 'bookmark', web: 'bookmark' }} tintColor={color} size={21} /> }} />
    </Tabs>
  );
}
