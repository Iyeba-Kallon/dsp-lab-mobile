import { useMemo } from 'react';
import { computeFFT, computeMean, computePeak, computeRMS } from '@/utils/dsp';

export function useFFT(signal: Float32Array, sampleRate: number) {
  return useMemo(() => ({
    ...computeFFT(signal, sampleRate),
    rms: computeRMS(signal),
    peak: computePeak(signal),
    mean: computeMean(signal),
  }), [signal, sampleRate]);
}
