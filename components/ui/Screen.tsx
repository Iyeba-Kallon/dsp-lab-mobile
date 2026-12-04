import React from 'react';
import { Platform, View, Text, ScrollView, StatusBar } from 'react-native';
import Head from 'expo-router/head';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/Colors';

interface ScreenProps {
  title: string;
  highlight: string;
  color: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function Screen({ title, highlight, color, subtitle, children }: ScreenProps) {
  const { top } = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background, paddingTop: top }}>
      {Platform.OS === 'web' && <Head><title>{`${title} ${highlight} | DSP Lab`}</title></Head>}
      <StatusBar barStyle="light-content" />
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
      >
        <View className="mb-8 pt-6">
          <Text role="heading" className="text-white text-3xl font-bold tracking-tight">
            {title} <Text style={{ color }}>{highlight}</Text>
          </Text>
          <Text className="text-slate-400 text-xs font-mono mt-1 tracking-widest uppercase">{subtitle}</Text>
        </View>
        {children}
      </ScrollView>
    </View>
  );
}
