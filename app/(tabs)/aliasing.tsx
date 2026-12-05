import { useState } from 'react';
import { Text, View } from 'react-native';
import SignalPlot from '@/components/charts/SignalPlot';
import Slider from '@/components/inputs/Slider';
import Screen from '@/components/ui/Screen';
import colors from '@/constants/colors.json';
import { aliasFrequency, aliasPhase, computePeak, generateSignal, SignalType } from '@/utils/dsp';

const AMPLITUDE = 0.8;
const DURATION_MS = 5;
const SAMPLE_RATE = 4000;
const NYQUIST = SAMPLE_RATE / 2;
const CURVE_RATE = 128000; // dense enough to draw a smooth curve

function tone(frequency: number, rate: number, startPhase: number) {
  return generateSignal(SignalType.SINE, frequency, AMPLITUDE, rate, (rate * DURATION_MS) / 1000 + 1, startPhase);
}

export default function AliasingScreen() {
  const [frequency, setFrequency] = useState(3000);
  const [phaseDegrees, setPhaseDegrees] = useState(0);
  const phase = phaseDegrees / 360;

  const alias = aliasFrequency(frequency, SAMPLE_RATE);
  const samples = tone(frequency, SAMPLE_RATE, phase);
  const aliasCurve = {
    label: 'Alias',
    data: tone(alias, CURVE_RATE, aliasPhase(frequency, SAMPLE_RATE, phase)),
    xStep: 1000 / CURVE_RATE,
    color: colors.output,
  };

  let explanation = `${frequency} Hz is below the Nyquist limit of ${NYQUIST} Hz, half the sample rate. No other tone below the limit fits these samples, so the original can be recovered exactly.`;
  if (frequency === NYQUIST) {
    explanation = `At exactly the Nyquist limit the samples depend on phase. This tone has an amplitude of ${AMPLITUDE.toFixed(2)}, but at a start phase of ${phaseDegrees} deg its samples peak at ${computePeak(samples).toFixed(2)}.`;
  } else if (frequency > NYQUIST) {
    explanation = `${frequency} Hz is above the Nyquist limit of ${NYQUIST} Hz, half the sample rate. Its samples are identical to those of a ${alias} Hz tone, so the original frequency cannot be recovered.`;
  }

  return (
    <Screen
      title="Aliasing"
      chart={
        <>
          <SignalPlot
            title={`First ${DURATION_MS} ms`}
            series={[
              { label: 'Original', data: tone(frequency, CURVE_RATE, phase), xStep: 1000 / CURVE_RATE, color: colors.input },
              ...(frequency < NYQUIST ? [] : [aliasCurve]),
              { label: 'Samples', data: samples, xStep: 1000 / SAMPLE_RATE, color: colors.ink, mark: 'dots' },
            ]}
            xTicks={[0, 1, 2, 3, 4, 5]}
            minHeight={240}
          />
          <View className="flex-row justify-between">
            {[
              ['Original', frequency],
              ['Sampled at', SAMPLE_RATE],
              ['Appears as', alias],
            ].map(([label, value]) => (
              <View key={label}>
                <Text className="font-sans text-sm text-muted">{label}</Text>
                <Text className="font-mono text-lg text-ink">{value} Hz</Text>
              </View>
            ))}
          </View>
        </>
      }
      controls={
        <>
          <Slider label="Original frequency" value={frequency} min={100} max={8000} step={50} unit="Hz" onValueChange={setFrequency} />
          <Slider label="Start phase" value={phaseDegrees} min={0} max={90} step={15} unit="deg" onValueChange={setPhaseDegrees} />
        </>
      }
    >
      <Text className="max-w-2xl font-sans text-sm leading-6 text-muted">{explanation}</Text>
    </Screen>
  );
}
