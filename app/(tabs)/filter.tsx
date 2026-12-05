import { useMemo, useState } from 'react';
import { Text } from 'react-native';
import SignalPlot from '@/components/charts/SignalPlot';
import OptionGroup from '@/components/inputs/OptionGroup';
import Slider from '@/components/inputs/Slider';
import Screen from '@/components/ui/Screen';
import colors from '@/constants/colors.json';
import { RESPONSE_FLOOR_DB, useFilter } from '@/hooks/useFilter';
import { FilterType, generateSignal, SignalType } from '@/utils/dsp';

const SAMPLE_RATE = 8000;
const NYQUIST = SAMPLE_RATE / 2;
const MAX_CUTOFF = NYQUIST - 50;
const MIN_BANDWIDTH = 100;

const FILTER_TYPES: { value: FilterType; label: string }[] = [
  { value: 'lowpass', label: 'Low pass' },
  { value: 'highpass', label: 'High pass' },
  { value: 'bandpass', label: 'Band pass' },
];

export default function FilterScreen() {
  const signal = useMemo(
    () => generateSignal(SignalType.SINE, 440, 0.7, SAMPLE_RATE, 1024).map(value => value + (Math.random() * 2 - 1) * 0.2),
    []
  );

  const [filterType, setFilterType] = useState<FilterType>('lowpass');
  const [cutoff, setCutoff] = useState(1000);
  const [cutoffHigh, setCutoffHigh] = useState(2000);
  const [order, setOrder] = useState(32);

  const isBandPass = filterType === 'bandpass';
  const maxCutoff = isBandPass ? MAX_CUTOFF - MIN_BANDWIDTH : MAX_CUTOFF;
  const activeCutoff = Math.min(cutoff, maxCutoff);
  const minCutoffHigh = activeCutoff + MIN_BANDWIDTH;
  const activeCutoffHigh = Math.max(cutoffHigh, minCutoffHigh);

  const { filteredSignal, responseDb } = useFilter({
    signal,
    filterType,
    cutoff: activeCutoff,
    order,
    sampleRate: SAMPLE_RATE,
    cutoffHigh: activeCutoffHigh,
  });

  const cutoffs = isBandPass ? [activeCutoff, activeCutoffHigh] : [activeCutoff];
  const typeLabel = FILTER_TYPES.find(({ value }) => value === filterType)?.label;

  return (
    <Screen
      title="FIR filter"
      chart={
        <SignalPlot
          title="Frequency response (dB)"
          series={[{ label: 'Gain', data: responseDb, xStep: NYQUIST / (responseDb.length - 1), color: colors.accent }]}
          xTicks={[0, 1000, 2000, 3000, 4000]}
          xUnit="Hz"
          yTicks={[RESPONSE_FLOOR_DB, -60, -40, -20, 0]}
          cutoffs={cutoffs}
          description={`${typeLabel}, order ${order}, cutoff ${cutoffs.join(' and ')} Hz.`}
        />
      }
      controls={
        <>
          <OptionGroup label="Type" options={FILTER_TYPES} value={filterType} onChange={setFilterType} />
          <Slider
            label={isBandPass ? 'Low cutoff' : 'Cutoff'}
            value={activeCutoff}
            min={20}
            max={maxCutoff}
            step={50}
            unit="Hz"
            onValueChange={setCutoff}
          />
          {isBandPass && (
            <Slider
              label="High cutoff"
              value={activeCutoffHigh}
              min={minCutoffHigh}
              max={MAX_CUTOFF}
              step={50}
              unit="Hz"
              onValueChange={setCutoffHigh}
            />
          )}
          <Slider label="Order" value={order} min={4} max={64} step={2} onValueChange={setOrder} />
        </>
      }
    >
      <SignalPlot
        title="440 Hz tone with noise, first 20 ms"
        series={[
          { label: 'Input', data: signal, xStep: 1000 / SAMPLE_RATE, color: colors.input },
          { label: 'Output', data: filteredSignal, xStep: 1000 / SAMPLE_RATE, color: colors.output },
        ]}
        xTicks={[0, 5, 10, 15, 20]}
      />
      <Text className="max-w-2xl font-sans text-sm leading-6 text-muted">
        A higher order narrows the transition between the frequencies that pass and the ones that are blocked. It also
        blocks more, until the Hamming window limits it at about 50 dB. The cost is delay: half the order,
        here {order / 2} samples. Gains below {RESPONSE_FLOOR_DB} dB are drawn at {RESPONSE_FLOOR_DB} dB.
      </Text>
    </Screen>
  );
}
