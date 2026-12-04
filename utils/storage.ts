import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseSavedSignals, SavedSignal } from './savedSignals';

const LIBRARY_KEY = 'dsp_library';

export async function loadSignals() {
  return parseSavedSignals(await AsyncStorage.getItem(LIBRARY_KEY));
}

export async function saveSignal(signal: SavedSignal) {
  const signals = await loadSignals();
  await AsyncStorage.setItem(LIBRARY_KEY, JSON.stringify([...signals, signal]));
}

export async function deleteSignal(id: string) {
  const signals = await loadSignals();
  await AsyncStorage.setItem(LIBRARY_KEY, JSON.stringify(signals.filter(signal => signal.id !== id)));
}
