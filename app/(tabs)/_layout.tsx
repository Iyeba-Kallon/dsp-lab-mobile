import React from 'react';
import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/Colors';

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.neon.cyan,
        tabBarInactiveTintColor: '#94a3b8',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.background,
          borderTopColor: 'rgba(255,255,255,0.05)',
          paddingTop: 8,
          height: 64 + bottom,
        },
        tabBarLabelStyle: {
          fontSize: 9,
          paddingBottom: 8,
        }
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Generate',
          tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'waveform.path', android: 'graphic_eq', web: 'graphic_eq' }} tintColor={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="filter"
        options={{
          title: 'Filter',
          tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'f.cursive', android: 'filter_alt', web: 'filter_alt' }} tintColor={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="analyze"
        options={{
          title: 'Analyze',
          tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'chart.bar.xaxis', android: 'bar_chart', web: 'bar_chart' }} tintColor={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="mixer"
        options={{
          title: 'Mixer',
          tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }} tintColor={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="aliasing"
        options={{
          title: 'Aliasing',
          tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'waveform.path.badge.minus', android: 'ssid_chart', web: 'ssid_chart' }} tintColor={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="convolution"
        options={{
          title: 'Convolve',
          tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'asterisk.circle', android: 'join_inner', web: 'join_inner' }} tintColor={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: 'Library',
          tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'folder', android: 'folder', web: 'folder' }} tintColor={color} size={24} />,
        }}
      />
    </Tabs>
  );
}
