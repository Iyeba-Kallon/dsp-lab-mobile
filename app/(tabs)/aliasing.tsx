import React, { useState } from 'react';
import { View, Text, ScrollView, StatusBar } from 'react-native';
import { aliasFrequency, aliasPhase, computePeak, generateSignal, SignalType } from '@/utils/dsp';
import SignalPlot from '@/components/charts/SignalPlot';
import NeonSlider from '@/components/inputs/NeonSlider';
import GlassCard from '@/components/ui/GlassCard';
import Colors from '@/constants/Colors';

const AMPLITUDE = 0.8;
const DURATION_MS = 5;
const CURVE_RATE = 128000; // dense enough to draw a smooth curve

export default function AliasingScreen() {
  const [freq, setFreq] = useState(1000);
  const [phaseDegrees, setPhaseDegrees] = useState(0);
  const phase = phaseDegrees / 360;
  const sampleRate = 4000;
  const nyquist = sampleRate / 2;

  const aliasedFreq = aliasFrequency(freq, sampleRate);
  const isSafe = freq < nyquist;
  const isAliased = freq > nyquist;

  const tone = (frequency: number, rate: number, startPhase: number) =>
    generateSignal(SignalType.SINE, frequency, AMPLITUDE, rate, (rate * DURATION_MS) / 1000 + 1, startPhase);

  const samples = tone(freq, sampleRate, phase);
  const original = tone(freq, CURVE_RATE, phase);
  const lowestMatch = tone(aliasedFreq, CURVE_RATE, aliasPhase(freq, sampleRate, phase));
  const timeAxis = { xStep: 1000 / CURVE_RATE, xMax: DURATION_MS, markers: { data: samples, xStep: 1000 / sampleRate } };

  return (
    <View className="flex-1 bg-slate-950">
      <StatusBar barStyle="light-content" />
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        
        {/* Header */}
        <View className="mb-8 pt-6">
          <Text className="text-white text-3xl font-bold tracking-tight">Spectral <Text style={{ color: Colors.neon.magenta }}>Aliasing</Text></Text>
          <Text className="text-slate-500 text-xs font-mono mt-1 tracking-widest uppercase">The Nyquist Limit Demo</Text>
        </View>

        {/* Visualizer Section */}
        <View className="mb-8">
            <SignalPlot
                {...timeAxis}
                data={original}
                color={Colors.neon.cyan}
                label={`Original ${freq} Hz tone, dots = samples`}
                height={180}
            />
            <SignalPlot
                {...timeAxis}
                data={lowestMatch}
                color={isSafe ? Colors.neon.green : Colors.neon.magenta}
                label={`Same samples, lowest matching tone: ${aliasedFreq} Hz ${isSafe ? '(SAFE)' : isAliased ? '(ALIASED)' : '(AT NYQUIST)'}`}
                height={180}
            />
        </View>

        {/* Simulation Dashboard */}
        <GlassCard className="mb-8">
          <View className="flex-row justify-between items-center mb-6">
             <View>
               <Text className="text-slate-500 text-[10px] uppercase font-mono tracking-widest mb-1">Target Frequency</Text>
               <Text className={`text-xl font-bold font-mono ${isSafe ? 'text-teal-400' : 'text-rose-400'}`}>
                 {freq.toLocaleString()} Hz
               </Text>
             </View>
             <View className="items-end">
               <Text className="text-slate-500 text-[10px] uppercase font-mono tracking-widest mb-1">Nyquist Limit</Text>
               <Text className="text-white text-xs font-mono">{nyquist} Hz</Text>
             </View>
          </View>

          <NeonSlider
            label="Adjust Oscillator"
            value={freq}
            min={100}
            max={8000}
            step={50}
            suffix="Hz"
            onValueChange={setFreq}
            color={isSafe ? Colors.neon.cyan : Colors.neon.magenta}
          />

          <NeonSlider
            label="Start Phase"
            value={phaseDegrees}
            min={0}
            max={90}
            step={15}
            suffix="°"
            onValueChange={setPhaseDegrees}
            color={isSafe ? Colors.neon.cyan : Colors.neon.magenta}
          />
        </GlassCard>

        {/* Diagnostic Box */}
        {!isSafe ? (
          <GlassCard className="border-white/20 bg-rose-500/5 mb-8">
             <View className="flex-row gap-3 items-center mb-3">
                <View className="w-2 h-2 rounded-full bg-rose-500" />
                <Text className="text-rose-400 font-bold uppercase text-[10px] tracking-widest">{isAliased ? 'Folding Violation' : 'Nyquist Boundary'}</Text>
             </View>
             <Text className="text-rose-200/80 text-xs font-mono leading-relaxed">
               {isAliased ? (
                 <>
                   The frequency exceeds the Nyquist limit. Its samples are identical to those of
                   a <Text className="text-white font-bold">{aliasedFreq} Hz</Text> tone, so the original frequency cannot be recovered.
                 </>
               ) : (
                 <>
                   At exactly the Nyquist limit the samples depend on phase. This tone has an amplitude of {AMPLITUDE.toFixed(2)}, but
                   at {phaseDegrees}° its samples peak at <Text className="text-white font-bold">{computePeak(samples).toFixed(2)}</Text>.
                 </>
               )}
             </Text>
          </GlassCard>
        ) : (
          <GlassCard className="border-white/20 bg-emerald-500/5 mb-8">
             <View className="flex-row gap-3 items-center mb-3">
                <View className="w-2 h-2 rounded-full bg-emerald-500" />
                <Text className="text-emerald-400 font-bold uppercase text-[10px] tracking-widest">Sampling Valid</Text>
             </View>
             <Text className="text-emerald-200/80 text-xs font-mono leading-relaxed">
               The frequency is below the Nyquist limit, so no lower tone shares these samples. In theory, the
               Whittaker–Shannon interpolation formula can recover the original signal exactly.
             </Text>
          </GlassCard>
        )}

      </ScrollView>
    </View>
  );
}
