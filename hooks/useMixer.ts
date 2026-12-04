import { useMemo } from 'react';
import { generateSignal, SignalType, mixSignals, clampSignal, detectClipRatio } from '@/utils/dsp';

export interface SlotConfig {
  type: SignalType;
  frequency: number;
  gain: number;
  enabled: boolean;
}

interface UseMixerProps {
  slots: SlotConfig[];
  sampleRate: number;
  numSamples: number;
}

/**
 * Hook to manage multi-signal mixing state and clipping analysis.
 */
export function useMixer({ slots, sampleRate, numSamples }: UseMixerProps) {
  return useMemo(() => {
    const signals = slots.map(slot => generateSignal(slot.type, slot.frequency, 1.0, sampleRate, numSamples));
    const sum = mixSignals(signals, slots.map(slot => (slot.enabled ? slot.gain : 0)));
    const clipRatio = detectClipRatio(sum);

    return {
      mixedSignal: clampSignal(sum),
      clipping: clipRatio > 0,
      clipRatio,
    };
  }, [slots, sampleRate, numSamples]);
}
