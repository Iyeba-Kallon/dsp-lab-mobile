import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Head from 'expo-router/head';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SectionTabs } from '@/components/ui/Navigation';

interface ScreenProps {
  title: string;
  chart?: ReactNode;
  controls?: ReactNode;
  children?: ReactNode;
}

export default function Screen({ title, chart, controls, children }: ScreenProps) {
  const { top } = useSafeAreaInsets();
  const visibility = useIsFocused() ? '' : 'web:invisible'; // keeps the Tab key out of background screens

  return (
    <KeyboardAvoidingView
      behavior="padding"
      enabled={Platform.OS === 'android'}
      style={{ paddingTop: top }}
      className={`flex-1 bg-canvas ${visibility}`}
    >
      {Platform.OS === 'web' && <Head><title>{`${title} | DSP Lab`}</title></Head>}
      <StatusBar barStyle="light-content" />
      <SectionTabs />
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <View className="w-full max-w-6xl self-center px-4 pt-4 pb-8 gap-6 md:px-8 md:pt-6">
          <Text role="heading" className="-mb-2 font-strong text-xl text-ink">{title}</Text>
          {chart && (
            <View className="gap-6 md:flex-row">
              <View className="gap-4 md:flex-1 lg:min-h-[440px]">{chart}</View>
              <View className="gap-5 md:w-72 md:pl-6 md:border-l md:border-line">{controls}</View>
            </View>
          )}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
