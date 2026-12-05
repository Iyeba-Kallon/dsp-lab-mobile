import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Link, router, useFocusEffect } from 'expo-router';
import Screen from '@/components/ui/Screen';
import { SavedSignal } from '@/utils/savedSignals';
import { deleteSignal, loadSignals, saveSignal } from '@/utils/storage';

export default function LibraryScreen() {
  const [signals, setSignals] = useState<SavedSignal[]>();
  const [deleted, setDeleted] = useState<SavedSignal>();
  const [storageFailed, setStorageFailed] = useState(false);

  const update = useCallback(async (change?: () => Promise<void>) => {
    try {
      await change?.();
      setSignals((await loadSignals()).sort((a, b) => a.id.localeCompare(b.id)));
      setStorageFailed(false);
      return true;
    } catch {
      setStorageFailed(true);
      return false;
    }
  }, []);

  useFocusEffect(useCallback(() => {
    update();
  }, [update]));

  const remove = async (signal: SavedSignal) => {
    if (await update(() => deleteSignal(signal.id))) setDeleted(signal);
  };

  const undo = async (signal: SavedSignal) => {
    setDeleted(undefined);
    if (!(await update(() => saveSignal(signal)))) setDeleted(signal);
  };

  return (
    <Screen title="Saved signals">
      {storageFailed && (
        <Text aria-live="polite" className="font-sans text-sm text-warning">
          Device storage is unavailable. Your saved signals could not be updated.
        </Text>
      )}

      {deleted && (
        <View aria-live="polite" className="flex-row items-center justify-between gap-4 pl-4 rounded-md border border-line bg-surface">
          <Text className="shrink font-sans text-sm text-ink">Deleted "{deleted.name}"</Text>
          <Pressable role="button" onPress={() => undo(deleted)} className="min-h-[44px] px-4 justify-center">
            <Text className="font-strong text-sm text-accent">Undo</Text>
          </Pressable>
        </View>
      )}

      {signals?.length === 0 && !storageFailed && (
        <View className="items-start">
          <Text className="font-sans text-base text-muted">Signals you save on the Generate screen appear here.</Text>
          <Link href="/" className="py-3 font-strong text-base text-accent">Generate a signal</Link>
        </View>
      )}

      {signals && signals.length > 0 && (
        <View className="border-t border-line">
          {signals.map(signal => (
            <View key={signal.id} className="flex-row items-center gap-2 py-3 border-b border-line">
              <View className="flex-1 min-w-0">
                <Text className="font-strong text-base text-ink">{signal.name}</Text>
                <Text className="mt-1 font-mono text-xs leading-5 text-muted">
                  {signal.type}, {signal.frequency} Hz, amplitude {signal.amplitude.toFixed(2)}, sampled at {signal.sampleRate} Hz
                </Text>
              </View>
              <Pressable
                role="button"
                aria-label={`Load ${signal.name}`}
                onPress={() => router.navigate({ pathname: '/', params: { saved: signal.id } })}
                className="min-h-[44px] px-4 justify-center rounded-md border border-accent"
              >
                <Text className="font-strong text-sm text-accent">Load</Text>
              </Pressable>
              <Pressable
                role="button"
                aria-label={`Delete ${signal.name}`}
                onPress={() => remove(signal)}
                className="min-h-[44px] px-3 justify-center"
              >
                <Text className="font-sans text-sm text-muted">Delete</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}
