import { useState } from 'react';
import { Text, View } from 'react-native';
import SignalPlot from '@/components/charts/SignalPlot';
import OptionGroup from '@/components/inputs/OptionGroup';
import Slider from '@/components/inputs/Slider';
import Readout from '@/components/ui/Readout';
import Screen from '@/components/ui/Screen';
import colors from '@/constants/colors.json';
import { SlotConfig, useMixer } from '@/hooks/useMixer';
import { SignalType } from '@/utils/dsp';

const SAMPLE_RATE = 8000;
const NUM_SAMPLES = 1024;

const SOURCES: { value: SignalType | 'off'; label: string }[] = [
  { value: 'off', label: 'Off' },
  { value: SignalType.SINE, label: 'Sine' },
  { value: SignalType.SQUARE, label: 'Square' },
  { value: SignalType.SAWTOOTH, label: 'Saw' },
];

export default function MixerScreen() {
  const [slots, setSlots] = useState<SlotConfig[]>([
    { type: SignalType.SINE, frequency: 440, gain: 0.5, enabled: true },
    { type: SignalType.SQUARE, frequency: 880, gain: 0.3, enabled: true },
    { type: SignalType.SAWTOOTH, frequency: 220, gain: 0.2, enabled: false },
  ]);

  const { mixedSignal, clipping, clipRatio } = useMixer({ slots, sampleRate: SAMPLE_RATE, numSamples: NUM_SAMPLES });

  const updateSlot = (index: number, changes: Partial<SlotConfig>) => {
    setSlots(current => current.map((slot, i) => (i === index ? { ...slot, ...changes } : slot)));
  };

  return (
    <Screen
      title="Mix signals"
      chart={
        <>
          <SignalPlot
            title="Mixed output, first 20 ms"
            series={[{ label: 'Output', data: mixedSignal, xStep: 1000 / SAMPLE_RATE, color: colors.output }]}
            xTicks={[0, 5, 10, 15, 20]}
          />
          <Readout
            label={`Clipped samples, full ${(NUM_SAMPLES / SAMPLE_RATE) * 1000} ms`}
            value={`${(clipRatio * 100).toFixed(1)}%`}
            warning={clipping}
          />
        </>
      }
      controls={slots.map((slot, index) => (
        <View key={index} className={`gap-5 ${index > 0 ? 'pt-5 border-t border-line' : ''}`}>
          <OptionGroup
            label={`Signal ${index + 1}`}
            options={SOURCES}
            value={slot.enabled ? slot.type : 'off'}
            onChange={source => updateSlot(index, source === 'off' ? { enabled: false } : { enabled: true, type: source })}
          />
          {slot.enabled && (
            <>
              <Slider
                label="Frequency"
                value={slot.frequency}
                min={20}
                max={2000}
                unit="Hz"
                onValueChange={frequency => updateSlot(index, { frequency })}
              />
              <Slider
                label="Gain"
                value={slot.gain}
                min={0}
                max={1}
                step={0.01}
                onValueChange={gain => updateSlot(index, { gain })}
              />
            </>
          )}
        </View>
      ))}
    >
      <Text className="max-w-2xl font-sans text-sm leading-6 text-muted">
        The output is the sum of the signals, limited to ±1. Anything beyond that is clipped, which distorts the waveform.
        Lower a gain to bring it back within range.
      </Text>
    </Screen>
  );
}
