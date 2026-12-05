import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { Sidebar, TabBar } from '@/components/ui/Navigation';

export default function TabLayout() {
  return (
    <View className="flex-1 flex-row bg-canvas">
      <Sidebar />
      <View className="flex-1">
        <Tabs tabBar={() => <TabBar />} screenOptions={{ headerShown: false }} />
      </View>
    </View>
  );
}
