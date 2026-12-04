import { useMemo } from 'react';
import { applyFIRFilter, FilterType } from '@/utils/dsp';

interface UseFilterProps {
  signal: Float32Array;
  filterType: FilterType;
  cutoff: number;
  order: number;
  sampleRate: number;
  cutoffHigh?: number;
}

export function useFilter({
  signal,
  filterType,
  cutoff,
  order,
  sampleRate,
  cutoffHigh,
}: UseFilterProps) {
  const filteredSignal = useMemo(() => {
    return applyFIRFilter(
      signal,
      cutoff,
      order,
      filterType,
      sampleRate,
      cutoffHigh
    );
  }, [signal, filterType, cutoff, order, sampleRate, cutoffHigh]);

  return { filteredSignal };
}
