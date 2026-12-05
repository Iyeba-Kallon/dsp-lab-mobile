import { useMemo, useState } from 'react';
import { Text } from 'react-native';
import SignalPlot from '@/components/charts/SignalPlot';
import Slider from '@/components/inputs/Slider';
import Screen from '@/components/ui/Screen';
import colors from '@/constants/colors.json';
import { convolve } from '@/utils/dsp';

const INPUT_LENGTH = 60;
const SAMPLE_AXIS = { xTicks: [0, 20, 40, 60, 80], xUnit: 'n', minHeight: 116 };

export default function ConvolutionScreen() {
  const [pulseWidth, setPulseWidth] = useState(16);
  const [kernelSize, setKernelSize] = useState(8);

  const input = useMemo(() => {
    const start = Math.floor((INPUT_LENGTH - pulseWidth) / 2);
    return new Float32Array(INPUT_LENGTH).fill(1, start, start + pulseWidth);
  }, [pulseWidth]);

  const kernel = useMemo(() => new Float32Array(kernelSize).fill(1 / kernelSize), [kernelSize]);

  const output = useMemo(() => convolve(input, kernel), [input, kernel]);

  return (
    <Screen
      title="Convolution"
      chart={
        <>
          <SignalPlot
            {...SAMPLE_AXIS}
            title={`Input x[n], ${input.length} samples`}
            series={[{ label: 'Input', data: input, xStep: 1, color: colors.input, mark: 'stems' }]}
            yTicks={[0, 0.5, 1]}
          />
          <SignalPlot
            {...SAMPLE_AXIS}
            title={`Kernel h[n], ${kernel.length} samples, enlarged`}
            series={[{ label: 'Kernel', data: kernel, xStep: 1, color: colors.accent, mark: 'stems' }]}
            yTicks={[0, 1 / kernelSize]}
          />
          <SignalPlot
            {...SAMPLE_AXIS}
            title={`Output y[n] = x[n] * h[n], ${output.length} samples`}
            series={[{ label: 'Output', data: output, xStep: 1, color: colors.output, mark: 'stems' }]}
            yTicks={[0, 0.5, 1]}
          />
        </>
      }
      controls={
        <>
          <Slider label="Pulse width" value={pulseWidth} min={2} max={40} unit="samples" onValueChange={setPulseWidth} />
          <Slider label="Kernel length" value={kernelSize} min={1} max={20} unit="samples" onValueChange={setKernelSize} />
        </>
      }
    >
      <Text className="max-w-2xl font-sans text-sm leading-6 text-muted">
        Each output sample is the average of the last {kernelSize} input samples. A longer kernel smooths the edges of the
        pulse more and delays it further, which makes a moving average a simple low-pass filter.
      </Text>
    </Screen>
  );
}
