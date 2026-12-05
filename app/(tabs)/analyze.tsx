import { useMemo } from 'react';
import { Text, View } from 'react-native';
import SignalPlot from '@/components/charts/SignalPlot';
import Readout from '@/components/ui/Readout';
import Screen from '@/components/ui/Screen';
import colors from '@/constants/colors.json';
import { useFFT } from '@/hooks/useFFT';
import { generateSignal, mixSignals, SignalType } from '@/utils/dsp';

const SAMPLE_RATE = 8000;
const NUM_SAMPLES = 1024;
const TONES = [
  { frequency: 440, amplitude: 0.6 },
  { frequency: 880, amplitude: 0.3 },
];

export default function AnalyzeScreen() {
  const signal = useMemo(() => mixSignals(
    TONES.map(({ frequency, amplitude }) => generateSignal(SignalType.SINE, frequency, amplitude, SAMPLE_RATE, NUM_SAMPLES)),
    TONES.map(() => 1)
  ), []);

  const { magnitudes, frequencies, rms, peak, mean } = useFFT(signal, SAMPLE_RATE);
  const binWidth = frequencies[1];

  return (
    <Screen
      title="Frequency spectrum"
      chart={
        <SignalPlot
          title="Amplitude by frequency"
          series={[{ label: 'Spectrum', data: magnitudes, xStep: binWidth, color: colors.input, mark: 'bars' }]}
          xTicks={[0, 1000, 2000, 3000, 4000]}
          xUnit="Hz"
          yTicks={[0, 0.25, 0.5, 0.75, 1]}
          minHeight={240}
        />
      }
      controls={
        <>
          <View>
            <Text className="font-strong text-sm text-ink">Amplitude at the nearest bin</Text>
            {TONES.map(({ frequency, amplitude }) => (
              <Readout
                key={frequency}
                label={`${frequency} Hz tone, true ${amplitude.toFixed(2)}`}
                value={magnitudes[Math.round(frequency / binWidth)].toFixed(2)}
              />
            ))}
          </View>
          <View>
            <Text className="font-strong text-sm text-ink">Full {(NUM_SAMPLES / SAMPLE_RATE) * 1000} ms</Text>
            <Readout label="RMS" value={rms.toFixed(3)} />
            <Readout label="Peak" value={peak.toFixed(3)} />
            <Readout label="Mean" value={mean.toFixed(3)} />
          </View>
        </>
      }
    >
      <SignalPlot
        title="Waveform, first 20 ms"
        series={[{ label: 'Signal', data: signal, xStep: 1000 / SAMPLE_RATE, color: colors.input }]}
        xTicks={[0, 5, 10, 15, 20]}
      />
      <Text className="max-w-2xl font-sans text-sm leading-6 text-muted">
        The signal is sampled at {SAMPLE_RATE} Hz, so FFT bins are {binWidth.toFixed(1)} Hz apart. A tone between two bins
        spreads across them, so its peak reads lower than its true amplitude.
      </Text>
    </Screen>
  );
}
