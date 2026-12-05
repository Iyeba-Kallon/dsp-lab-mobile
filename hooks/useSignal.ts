import { useCallback, useMemo, useState } from 'react';
import { generateSignal, SignalType } from '@/utils/dsp';

export interface SignalConfig {
  type: SignalType;
  frequency: number;
  amplitude: number;
  sampleRate: number;
  numSamples: number;
}

export function useSignal(initialConfig: SignalConfig) {
  const [config, setConfig] = useState(initialConfig);

  const signal = useMemo(
    () => generateSignal(config.type, config.frequency, config.amplitude, config.sampleRate, config.numSamples),
    [config]
  );

  const updateConfig = useCallback((changes: Partial<SignalConfig>) => {
    setConfig(previous => ({ ...previous, ...changes }));
  }, []);

  return { signal, config, updateConfig };
}
