import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, StatusBar } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import GlassCard from '@/components/ui/GlassCard';
import Colors from '@/constants/Colors';
import { SavedSignal } from '@/utils/savedSignals';
import { deleteSignal, loadSignals } from '@/utils/storage';

export default function LibraryScreen() {
  const [signals, setSignals] = useState<SavedSignal[]>([]);

  const [storageFailed, setStorageFailed] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setSignals(await loadSignals());
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    refresh();
  }, [refresh]));

  const remove = async (id: string) => {
    try {
      await deleteSignal(id);
      await refresh();
    } catch {
      setStorageFailed(true);
    }
  };

  return (
    <View className="flex-1 bg-slate-950">
      <StatusBar barStyle="light-content" />
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        
        {/* Header */}
        <View className="mb-8 pt-6">
          <Text className="text-white text-3xl font-bold tracking-tight">Signal <Text style={{ color: Colors.neon.green }}>Library</Text></Text>
          <Text className="text-slate-500 text-xs font-mono mt-1 tracking-widest uppercase">Vault of Waveforms</Text>
        </View>

        {storageFailed && (
          <Text aria-live="polite" className="text-rose-400 text-xs font-mono mb-6">Device storage is unavailable. Your saved signals could not be updated.</Text>
        )}

        {signals.length === 0 ? (
          <View className="items-center justify-center py-24 px-8 opacity-70">
            <SymbolView name={{ ios: 'folder.badge.questionmark', android: 'folder_off', web: 'folder_off' }} tintColor="#64748b" size={48} />
            <Text className="text-slate-500 mt-6 text-center font-mono text-xs uppercase tracking-widest leading-loose">
              No saved signals yet. Save one from the Generate tab.
            </Text>
          </View>
        ) : (
          <View>
            <Text className="text-slate-500 text-[10px] uppercase font-mono tracking-widest mb-4 ml-2">Stored Signals</Text>
            {signals.map(signal => (
              <GlassCard key={signal.id} className="mb-4">
                <View className="flex-row items-center gap-3">
                  <View className="flex-1 min-w-0">
                    <Text className="text-white font-bold text-base tracking-tight">{signal.name}</Text>
                    <View className="flex-row flex-wrap items-center mt-1">
                      <View className="bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20 mr-2">
                        <Text className="text-teal-400 text-[8px] font-mono uppercase font-bold">{signal.type}</Text>
                      </View>
                      <Text className="text-slate-500 text-[10px] font-mono">{signal.frequency} Hz · {signal.amplitude.toFixed(2)} V · {signal.sampleRate} Hz rate</Text>
                    </View>
                  </View>
                  
                  <Pressable
                    role="button"
                    aria-label={`Load ${signal.name}`}
                    onPress={() => router.navigate({ pathname: '/', params: { saved: signal.id } })}
                    className="px-4 py-3 rounded-full border border-white/20 bg-white/5"
                  >
                    <Text className="text-white text-xs font-mono font-bold">Load</Text>
                  </Pressable>

                  <Pressable
                    role="button"
                    aria-label={`Delete ${signal.name}`}
                    onPress={() => remove(signal.id)}
                    className="p-3 bg-rose-500/5 rounded-full border border-rose-500/10"
                  >
                    <SymbolView name={{ ios: 'trash', android: 'delete', web: 'delete' }} tintColor={Colors.neon.magenta} size={18} />
                  </Pressable>
                </View>
              </GlassCard>
            ))}
          </View>
        )}

      </ScrollView>
    </View>
  );
}
