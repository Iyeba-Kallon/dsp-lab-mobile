import React, { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSignal } from '@/hooks/useSignal';
import { SignalType } from '@/utils/dsp';
import SignalPlot from '@/components/charts/SignalPlot';
import NeonSlider from '@/components/inputs/NeonSlider';
import SaveSignalForm from '@/components/inputs/SaveSignalForm';
import GlassCard from '@/components/ui/GlassCard';
import Screen from '@/components/ui/Screen';
import Colors from '@/constants/Colors';
import { MAX_FREQUENCY, MIN_FREQUENCY, SAMPLE_RATES } from '@/utils/savedSignals';
import { loadSignals } from '@/utils/storage';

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
      const signal = (await loadSignals()).find(({ id }) => id === saved);
      if (signal) {
        const { type, frequency, amplitude, sampleRate } = signal;
        updateConfig({ type, frequency, amplitude, sampleRate });
      }
      router.setParams({ saved: undefined });
    };
    recall().catch(console.error);
  }, [saved, updateConfig]);

  const signalTypes = [
    { id: SignalType.SINE, label: 'Sine', color: Colors.neon.cyan },
    { id: SignalType.SQUARE, label: 'Square', color: Colors.neon.violet },
    { id: SignalType.SAWTOOTH, label: 'Saw', color: Colors.neon.magenta },
  ];

  return (
    <Screen title="Signal" highlight="Gen" color={Colors.neon.cyan} subtitle="Precision Waveform Lab">
      <View className="mb-8">
         <SignalPlot
           data={signal}
           xStep={1000 / config.sampleRate}
           xMax={20}
           color={signalTypes.find(t => t.id === config.type)?.color || Colors.neon.cyan}
           label="Waveform (first 20 ms)"
           height={240}
         />
      </View>

      <GlassCard>
        <View className="mb-8">
           <Text className="text-slate-400 text-[10px] uppercase font-mono tracking-widest mb-4">Oscillator Type</Text>
           <View className="flex-row gap-3">
             {signalTypes.map((type) => (
               <Pressable
                 key={type.id}
                 role="button"
                 aria-pressed={config.type === type.id}
                 accessibilityState={{ selected: config.type === type.id }}
                 onPress={() => updateConfig({ type: type.id })}
                 className={`flex-1 py-3 items-center rounded-xl border ${config.type === type.id ? 'border-white/20' : 'border-transparent'}`}
                 style={{ 
                   backgroundColor: config.type === type.id ? 'rgba(255, 255, 255, 0.05)' : 'transparent' 
                 }}
               >
                 <View 
                    className="w-2 h-2 rounded-full mb-2" 
                    style={{ 
                      backgroundColor: type.color,
                      shadowColor: type.color,
                      shadowOpacity: config.type === type.id ? 1 : 0.3,
                      shadowRadius: 5
                    }} 
                 />
                 <Text className={`text-[10px] font-mono uppercase tracking-tighter ${config.type === type.id ? 'text-white font-bold' : 'text-slate-400'}`}>
                   {type.label}
                 </Text>
               </Pressable>
             ))}
           </View>
        </View>

        <NeonSlider
          label="Frequency"
          value={config.frequency}
          min={MIN_FREQUENCY}
          max={MAX_FREQUENCY}
          step={1}
          suffix="Hz"
          onValueChange={(val) => updateConfig({ frequency: val })}
          color={signalTypes.find(t => t.id === config.type)?.color}
        />

        <NeonSlider
          label="Amplitude"
          value={config.amplitude}
          min={0}
          max={1.0}
          step={0.01}
          suffix="V"
          onValueChange={(val) => updateConfig({ amplitude: val })}
          color={signalTypes.find(t => t.id === config.type)?.color}
        />

        <View>
          <Text className="text-slate-400 text-[10px] uppercase font-mono tracking-widest mb-4">Sample Rate</Text>
          <View className="flex-row gap-2">
            {SAMPLE_RATES.map(sr => (
              <Pressable 
                key={sr}
                role="button"
                aria-pressed={config.sampleRate === sr}
                accessibilityState={{ selected: config.sampleRate === sr }}
                onPress={() => updateConfig({ sampleRate: sr })}
                className={`flex-1 items-center justify-center min-h-[44px] rounded-lg border ${config.sampleRate === sr ? 'bg-white/5 border-white/10' : 'border-transparent bg-black/20'}`}
              >
                <Text className={`text-[10px] font-mono ${config.sampleRate === sr ? 'text-teal-400' : 'text-slate-400'}`}>
                  {sr} Hz
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <SaveSignalForm config={config} />
      </GlassCard>
    </Screen>
  );
}
