import { SignalType } from './dsp.ts';

export const MIN_FREQUENCY = 20;
export const MAX_FREQUENCY = 2000;
export const SAMPLE_RATES = [8000, 16000, 44100];

export interface SavedSignal {
  id: string;
  name: string;
  type: SignalType;
  frequency: number;
  amplitude: number;
  sampleRate: number;
}

function isSavedSignal(value: unknown): value is SavedSignal {
  if (typeof value !== 'object' || value === null) return false;
  const signal = value as Record<keyof SavedSignal, unknown>;
  return (
    typeof signal.id === 'string' &&
    typeof signal.name === 'string' &&
    Object.values<unknown>(SignalType).includes(signal.type) &&
    typeof signal.frequency === 'number' &&
    signal.frequency >= MIN_FREQUENCY &&
    signal.frequency <= MAX_FREQUENCY &&
    typeof signal.amplitude === 'number' &&
    signal.amplitude >= 0 &&
    signal.amplitude <= 1 &&
    SAMPLE_RATES.some(rate => rate === signal.sampleRate)
  );
}

/**
 * Reads the stored library, skipping anything that is not a valid configuration.
 */
export function parseSavedSignals(json: string | null): SavedSignal[] {
  try {
    const value: unknown = JSON.parse(json ?? '[]');
    return Array.isArray(value) ? value.filter(isSavedSignal) : [];
  } catch {
    return [];
  }
}
