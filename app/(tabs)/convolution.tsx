import React, { useState, useMemo } from 'react';
import { View, Text } from 'react-native';
import { convolve } from '@/utils/dsp';
import SignalPlot from '@/components/charts/SignalPlot';
import NeonSlider from '@/components/inputs/NeonSlider';
import GlassCard from '@/components/ui/GlassCard';
import Screen from '@/components/ui/Screen';
import Colors from '@/constants/Colors';

export default function ConvolutionScreen() {
  const [pulseWidth, setPulseWidth] = useState(20);
  const [kernelSize, setKernelSize] = useState(15);
  const totalSamples = 120;
  const sampleAxis = { xStep: 1, xMax: 160, xUnit: 'n', bars: true };

  const input = useMemo(() => {
    const start = Math.floor((totalSamples - pulseWidth) / 2);
    return new Float32Array(totalSamples).fill(1, start, start + pulseWidth);
  }, [pulseWidth]);

  const kernel = useMemo(() => new Float32Array(kernelSize).fill(1 / kernelSize), [kernelSize]);

  const output = useMemo(() => convolve(input, kernel), [input, kernel]);

  return (
    <Screen title="Wave" highlight="Convolution" color={Colors.neon.yellow} subtitle="Linear System Processing">
      <View className="mb-8">
          <SignalPlot
              {...sampleAxis}
              data={input} 
              color={Colors.neon.cyan} 
              label={`Input x[n] (${input.length} samples)`}
              height={150}
          />
          <View className="h-4" />
          <SignalPlot
              {...sampleAxis}
              data={kernel} 
              color={Colors.neon.yellow} 
              label={`Kernel h[n] (${kernel.length} samples, enlarged scale)`}
              yMax={1 / kernelSize}
              height={130}
          />
          <View className="h-4" />
          <SignalPlot
              {...sampleAxis}
              data={output} 
              color="#ffffff" 
              label={`Output y[n] = x[n] * h[n] (${output.length} samples)`}
              height={150}
          />
      </View>

      <GlassCard className="mb-8">
        <Text className="text-slate-400 text-[10px] uppercase font-mono tracking-widest mb-6">Simulation Parameters</Text>
        
        <NeonSlider
          label="Input Pulse Width"
          value={pulseWidth}
          min={2}
          max={80}
          step={1}
          suffix=" Samples"
          onValueChange={setPulseWidth}
          color={Colors.neon.cyan}
        />

        <NeonSlider
          label="Kernel Smoothing (LTI)"
          value={kernelSize}
          min={1}
          max={40}
          step={1}
          suffix=" Taps"
          onValueChange={setKernelSize}
          color={Colors.neon.yellow}
        />
      </GlassCard>

      <GlassCard>
        <Text className="text-white font-bold mb-3">Mathematical Insight</Text>
        <Text className="text-slate-400 text-xs font-mono leading-relaxed">
          Convolution "slides" the kernel <Text className="text-amber-400">h(n)</Text> across the input <Text className="text-teal-400">x(n)</Text>. 
          The resulting <Text className="text-white">y(n)</Text> represents the cumulative overlap. Note how a wider kernel creates a smoother, 
          more delayed output, demonstrating the low-pass nature of a moving average filter.
        </Text>
      </GlassCard>
    </Screen>
  );
}
