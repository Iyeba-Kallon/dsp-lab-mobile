import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import colors from '@/constants/colors.json';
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
    <View>
      <View className="flex-row gap-2">
        <TextInput
          aria-label="Signal name"
          value={name}
          onChangeText={setName}
          placeholder="Name this signal"
          placeholderTextColor={colors.muted}
          maxLength={40}
          className="flex-1 min-w-0 min-h-[44px] px-3 rounded-md border border-muted/60 font-sans text-base text-ink"
        />
        <Pressable
          role="button"
          disabled={!trimmedName}
          onPress={save}
          className={`min-h-[44px] px-5 justify-center rounded-md border ${trimmedName ? 'border-accent' : 'border-line'}`}
        >
          <Text className={`font-strong text-sm ${trimmedName ? 'text-accent' : 'text-muted'}`}>Save</Text>
        </Pressable>
      </View>
      <Text aria-live="polite" className="mt-2 font-sans text-sm text-muted">{message}</Text>
    </View>
  );
}
