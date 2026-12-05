import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import SignalPlot from '@/components/charts/SignalPlot';
import OptionGroup from '@/components/inputs/OptionGroup';
import SaveSignalForm from '@/components/inputs/SaveSignalForm';
import Slider from '@/components/inputs/Slider';
import Screen from '@/components/ui/Screen';
import colors from '@/constants/colors.json';
import { useSignal } from '@/hooks/useSignal';
import { SignalType } from '@/utils/dsp';
import { MAX_FREQUENCY, MIN_FREQUENCY, SAMPLE_RATES } from '@/utils/savedSignals';
import { loadSignals } from '@/utils/storage';

const WAVEFORMS = [
  { value: SignalType.SINE, label: 'Sine' },
  { value: SignalType.SQUARE, label: 'Square' },
  { value: SignalType.SAWTOOTH, label: 'Saw' },
];

const RATE_OPTIONS = SAMPLE_RATES.map(rate => ({ value: rate, label: String(rate) }));

export default function GenerateScreen() {
  const { signal, config, updateConfig } = useSignal({
    type: SignalType.SINE,
    frequency: 440,
    amplitude: 0.8,
    sampleRate: 44100,
    numSamples: 1024,
  });

  const { saved } = useLocalSearchParams<{ saved?: string }>();

  useEffect(() => {
    if (!saved) return;
    const recall = async () => {
      const match = (await loadSignals()).find(({ id }) => id === saved);
      if (match) {
        const { type, frequency, amplitude, sampleRate } = match;
        updateConfig({ type, frequency, amplitude, sampleRate });
      }
      router.setParams({ saved: undefined });
    };
    recall().catch(console.error);
  }, [saved, updateConfig]);

  return (
    <Screen
      title="Generate a signal"
      chart={
        <SignalPlot
          title="Waveform, first 20 ms"
          series={[{ label: 'Signal', data: signal, xStep: 1000 / config.sampleRate, color: colors.input }]}
          xTicks={[0, 5, 10, 15, 20]}
          minHeight={240}
        />
      }
      controls={
        <>
          <OptionGroup label="Waveform" options={WAVEFORMS} value={config.type} onChange={type => updateConfig({ type })} />
          <Slider
            label="Frequency"
            value={config.frequency}
            min={MIN_FREQUENCY}
            max={MAX_FREQUENCY}
            unit="Hz"
            onValueChange={frequency => updateConfig({ frequency })}
          />
          <Slider
            label="Amplitude"
            value={config.amplitude}
            min={0}
            max={1}
            step={0.01}
            onValueChange={amplitude => updateConfig({ amplitude })}
          />
          <OptionGroup
            label="Sample rate (Hz)"
            options={RATE_OPTIONS}
            value={config.sampleRate}
            onChange={sampleRate => updateConfig({ sampleRate })}
          />
          <SaveSignalForm config={config} />
        </>
      }
    />
  );
}
