import React, { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { SignalConfig } from '@/hooks/useSignal';
import { saveSignal } from '@/utils/storage';

export default function SaveSignalForm({ config }: { config: SignalConfig }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const trimmedName = name.trim();

  const save = async () => {
    const { type, frequency, amplitude, sampleRate } = config;
    try {
      await saveSignal({ id: String(Date.now()), name: trimmedName, type, frequency, amplitude, sampleRate });
      setName('');
      setMessage(`Saved "${trimmedName}" to the Library.`);
    } catch {
      setMessage('Could not save. Device storage is unavailable.');
    }
  };

  return (
    <View className="mt-8">
      <Text className="text-slate-400 text-[10px] uppercase font-mono tracking-widest mb-4">Save to Library</Text>
      <View className="flex-row gap-2">
        <TextInput
          aria-label="Signal name"
          value={name}
          onChangeText={setName}
          placeholder="Name this signal"
          placeholderTextColor="#94a3b8"
          maxLength={40}
          className="flex-1 min-w-0 min-h-[44px] px-4 rounded-xl border border-white/10 bg-black/20 text-white text-xs font-mono"
        />
        <Pressable
          role="button"
          disabled={!trimmedName}
          onPress={save}
          className={`px-5 justify-center rounded-xl border border-white/20 bg-white/5 ${trimmedName ? '' : 'opacity-40'}`}
        >
          <Text className="text-white text-xs font-mono font-bold">Save</Text>
        </Pressable>
      </View>
      <Text aria-live="polite" className="text-slate-400 text-xs font-mono mt-3">{message}</Text>
    </View>
  );
}
