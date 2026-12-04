import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { generateSignal, mixSignals, SignalType } from '@/utils/dsp';
import { useFFT } from '@/hooks/useFFT';
import SignalPlot from '@/components/charts/SignalPlot';
import GlassCard from '@/components/ui/GlassCard';
import Screen from '@/components/ui/Screen';
import Colors from '@/constants/Colors';

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View className="flex-1 bg-white/5 border border-white/10 p-4 rounded-2xl mx-1 backdrop-blur-md">
      <Text className="text-slate-400 text-[10px] font-mono uppercase tracking-widest mb-1">{label}</Text>
      <Text style={{ color }} className="font-mono text-lg font-bold">{value.toFixed(3)}</Text>
    </View>
  );
}

export default function AnalyzeScreen() {
  const sampleRate = 8000;
  const numSamples = 1024;
  
  const signal = useMemo(() => mixSignals([
    generateSignal(SignalType.SINE, 440, 0.6, sampleRate, numSamples),
    generateSignal(SignalType.SINE, 880, 0.3, sampleRate, numSamples),
  ], [1, 1]), []);

  const { magnitudes, frequencies, rms, peak, mean } = useFFT(signal, sampleRate);

  return (
    <Screen title="Signal" highlight="Analysis" color={Colors.neon.yellow} subtitle="Deep Spectral Insights">
      <View className="mb-8">
          <SignalPlot
              data={signal} 
              color={Colors.neon.cyan} 
              label="Waveform (first 20 ms)"
              xStep={1000 / sampleRate}
              xMax={20}
              height={200}
          />
      </View>

      <View className="mb-8">
          <SignalPlot
              data={magnitudes}
              xStep={frequencies[1]}
              xMax={sampleRate / 2}
              xUnit="Hz"
              bars
              color={Colors.neon.yellow}
              label="Amplitude Spectrum (FFT)"
              height={220}
          />
      </View>

      <View className="mb-8">
        <Text className="text-slate-400 text-[10px] uppercase font-mono tracking-widest mb-4 ml-2">Signal Metrics (full {numSamples / sampleRate * 1000} ms)</Text>
        <View className="flex-row -mx-1">
          <StatCard label="RMS" value={rms} color={Colors.neon.green} />
          <StatCard label="Peak" value={peak} color={Colors.neon.cyan} />
          <StatCard label="Mean" value={mean} color={Colors.neon.blue} />
        </View>
      </View>

      <GlassCard className="mt-4">
           <Text className="text-slate-400 text-xs font-mono leading-relaxed">
              Two tones, <Text className="text-white">440 Hz</Text> at 0.6 and <Text className="text-white">880 Hz</Text> at 0.3, sampled at {sampleRate} Hz.
              FFT bins are {frequencies[1].toFixed(1)} Hz apart. A tone between two bins spreads across them, so its peak reads lower than its true amplitude.
           </Text>
      </GlassCard>
    </Screen>
  );
}
