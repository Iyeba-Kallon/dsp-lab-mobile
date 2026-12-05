import { useMemo } from 'react';
import { applyFIRFilter, designFIRKernel, FilterType, frequencyResponse, toDecibels } from '@/utils/dsp';

export const RESPONSE_FLOOR_DB = -80;
const RESPONSE_FFT_SIZE = 1024;

interface UseFilterProps {
  signal: Float32Array;
  filterType: FilterType;
  cutoff: number;
  order: number;
  sampleRate: number;
  cutoffHigh: number;
}

export function useFilter({ signal, filterType, cutoff, order, sampleRate, cutoffHigh }: UseFilterProps) {
  return useMemo(() => {
    const kernel = designFIRKernel(cutoff, order, filterType, sampleRate, cutoffHigh);
    return {
      filteredSignal: applyFIRFilter(signal, cutoff, order, filterType, sampleRate, cutoffHigh),
      responseDb: toDecibels(frequencyResponse(kernel, RESPONSE_FFT_SIZE), RESPONSE_FLOOR_DB),
    };
  }, [signal, filterType, cutoff, order, sampleRate, cutoffHigh]);
}
