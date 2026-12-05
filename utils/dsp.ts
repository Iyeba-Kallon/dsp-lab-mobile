import FFT from 'fft.js';

export const SignalType = {
  SINE: 'sine',
  SQUARE: 'square',
  SAWTOOTH: 'sawtooth',
} as const;
export type SignalType = (typeof SignalType)[keyof typeof SignalType];

export type FilterType = 'lowpass' | 'highpass' | 'bandpass';

function assertValid(condition: boolean, message: string) {
  if (!condition) throw new RangeError(message);
}

function assertSampleRate(sampleRate: number) {
  assertValid(sampleRate > 0 && sampleRate < Infinity, 'sampleRate must be a positive number');
}

function assertFrequency(frequency: number) {
  assertValid(frequency >= 0 && frequency < Infinity, 'frequency must be zero or a positive number');
}

/**
 * startPhase is in cycles, so 0.25 turns a sine into a cosine.
 */
export function generateSignal(
  type: SignalType,
  frequency: number,
  amplitude: number,
  sampleRate: number,
  numSamples: number,
  startPhase = 0
): Float32Array {
  assertSampleRate(sampleRate);
  assertFrequency(frequency);
  assertValid(Number.isFinite(amplitude), 'amplitude must be a finite number');
  assertValid(Number.isFinite(startPhase), 'startPhase must be a finite number');
  assertValid(Number.isInteger(numSamples) && numSamples >= 0, 'numSamples must be a whole number');

  const signal = new Float32Array(numSamples);

  for (let i = 0; i < numSamples; i++) {
    const cycles = (frequency * i) / sampleRate + startPhase;
    const phase = cycles - Math.floor(cycles);

    switch (type) {
      case SignalType.SINE:
        signal[i] = amplitude * Math.sin(2 * Math.PI * phase);
        break;
      case SignalType.SQUARE:
        signal[i] = amplitude * (phase < 0.5 ? 1 : -1);
        break;
      case SignalType.SAWTOOTH:
        signal[i] = amplitude * (2 * phase - 1);
        break;
    }
  }

  return signal;
}

export function applyFIR(signal: Float32Array, kernel: number[] | Float32Array): Float32Array {
  const output = new Float32Array(signal.length);
  const kernelLen = kernel.length;

  for (let i = 0; i < signal.length; i++) {
    let sum = 0;
    for (let j = 0; j < kernelLen; j++) {
      if (i - j >= 0) {
        sum += signal[i - j] * kernel[j];
      }
    }
    output[i] = sum;
  }

  return output;
}

/**
 * Returns interleaved real and imaginary parts. Only the bins from 0 to Nyquist are filled in.
 */
function zeroPaddedFFT(signal: Float32Array, fftSize: number): number[] {
  const fft = new FFT(fftSize);
  const input = new Float32Array(fftSize);
  input.set(signal);
  const spectrum = fft.createComplexArray();
  fft.realTransform(spectrum, input);
  return spectrum;
}

/**
 * Computes the single-sided amplitude spectrum, zero-padding to a power of two.
 */
export function computeFFT(signal: Float32Array, sampleRate: number): { frequencies: number[], magnitudes: number[] } {
  assertSampleRate(sampleRate);

  const n = signal.length;
  if (n === 0) return { frequencies: [], magnitudes: [] };

  let fftSize = 2;
  while (fftSize < n) fftSize *= 2;
  const out = zeroPaddedFFT(signal, fftSize);

  const nyquistBin = fftSize / 2;
  const frequencies: number[] = [];
  const magnitudes: number[] = [];

  for (let i = 0; i <= nyquistBin; i++) {
    // Every bin except DC and Nyquist shares its amplitude with a negative-frequency twin.
    const sides = i === 0 || i === nyquistBin ? 1 : 2;
    magnitudes.push((sides * Math.hypot(out[2 * i], out[2 * i + 1])) / n);
    frequencies.push((i / fftSize) * sampleRate);
  }

  return { frequencies, magnitudes };
}

export function computeRMS(signal: Float32Array): number {
  if (signal.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < signal.length; i++) {
    sum += signal[i] * signal[i];
  }
  return Math.sqrt(sum / signal.length);
}

export function computePeak(signal: ArrayLike<number>): number {
  let peak = 0;
  for (let i = 0; i < signal.length; i++) {
    peak = Math.max(peak, Math.abs(signal[i]));
  }
  return peak;
}

export function computeMean(signal: Float32Array): number {
  if (signal.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < signal.length; i++) {
    sum += signal[i];
  }
  return sum / signal.length;
}

/**
 * Combines multiple signals with independent gain controls.
 * The sum is not clamped, so clipping can be measured from it.
 */
export function mixSignals(
  signals: Float32Array[],
  gains: number[]
): Float32Array {
  assertValid(gains.length === signals.length && gains.every(Number.isFinite), 'each signal needs a finite gain');
  if (signals.length === 0) return new Float32Array(0);

  const maxLength = Math.max(...signals.map(s => s.length));
  const output = new Float32Array(maxLength);

  for (let i = 0; i < maxLength; i++) {
    let sum = 0;
    for (let s = 0; s < signals.length; s++) {
      if (i < signals[s].length) {
        sum += signals[s][i] * gains[s];
      }
    }
    output[i] = sum;
  }

  return output;
}

/**
 * Limits every sample to [-1, 1].
 */
export function clampSignal(signal: Float32Array): Float32Array {
  return signal.map(value => Math.max(-1, Math.min(1, value)));
}

/**
 * Returns the ratio of samples outside [-1, 1], counting NaN as outside.
 */
export function detectClipRatio(signal: Float32Array): number {
  if (signal.length === 0) return 0;
  let clipCount = 0;
  for (let i = 0; i < signal.length; i++) {
    if (!(Math.abs(signal[i]) <= 1)) clipCount++;
  }
  return clipCount / signal.length;
}

/**
 * Returns the frequency between 0 and Nyquist that a sampled tone appears at.
 */
export function aliasFrequency(frequency: number, sampleRate: number): number {
  assertSampleRate(sampleRate);
  assertFrequency(frequency);
  return Math.abs(frequency - Math.round(frequency / sampleRate) * sampleRate);
}

/**
 * Returns the start phase that makes the alias tone pass through the same samples.
 */
export function aliasPhase(frequency: number, sampleRate: number, startPhase: number): number {
  const isFoldedBack = Math.round(frequency / sampleRate) * sampleRate > frequency;
  return isFoldedBack ? 0.5 - startPhase : startPhase;
}

export function convolve(x: Float32Array, h: Float32Array): Float32Array {
  const n = x.length;
  const m = h.length;
  if (n === 0 || m === 0) return new Float32Array(0);

  const result = new Float32Array(n + m - 1);

  for (let i = 0; i < n + m - 1; i++) {
    let sum = 0;
    for (let j = 0; j < m; j++) {
      if (i - j >= 0 && i - j < n) {
        sum += x[i - j] * h[j];
      }
    }
    result[i] = sum;
  }

  return result;
}

/**
 * Designs a Hamming-windowed sinc kernel of order + 1 taps.
 */
export function designFIRKernel(
  cutoff: number,
  order: number,
  type: FilterType,
  sampleRate: number,
  cutoffHigh = 0
): Float32Array {
  const nyquist = sampleRate / 2;
  assertSampleRate(sampleRate);
  assertValid(order > 0 && order % 2 === 0, 'order must be a positive even number');
  assertValid(cutoff > 0 && cutoff < nyquist, 'cutoff must be between 0 and Nyquist');
  assertValid(
    type !== 'bandpass' || (cutoffHigh > cutoff && cutoffHigh < nyquist),
    'cutoffHigh must be between cutoff and Nyquist'
  );

  const M = order;
  const kernel = new Float32Array(M + 1);
  const fc = cutoff / sampleRate;
  const fc2 = cutoffHigh / sampleRate;

  for (let n = 0; n <= M; n++) {
    if (n === M / 2) {
      if (type === 'lowpass') kernel[n] = 2 * fc;
      else if (type === 'highpass') kernel[n] = 1 - 2 * fc;
      else if (type === 'bandpass') kernel[n] = 2 * (fc2 - fc);
    } else {
      const x = n - M / 2;
      const sinc1 = Math.sin(2 * Math.PI * fc * x) / (Math.PI * x);

      if (type === 'lowpass') {
        kernel[n] = sinc1;
      } else if (type === 'highpass') {
        kernel[n] = -sinc1;
      } else if (type === 'bandpass') {
        const sinc2 = Math.sin(2 * Math.PI * fc2 * x) / (Math.PI * x);
        kernel[n] = sinc2 - sinc1;
      }
    }
    kernel[n] *= (0.54 - 0.46 * Math.cos((2 * Math.PI * n) / M));
  }

  // Normalize to unit gain at DC, Nyquist or the centre of the band
  const reference = { lowpass: 0, highpass: 0.5, bandpass: (fc + fc2) / 2 }[type];
  const gain = kernel.reduce((sum, h, n) => sum + h * Math.cos(2 * Math.PI * reference * (n - M / 2)), 0);
  for (let i = 0; i < kernel.length; i++) kernel[i] /= gain;

  return kernel;
}

/**
 * Filters a signal with a kernel from designFIRKernel.
 * The output is delayed by order / 2 samples.
 */
export function applyFIRFilter(
  signal: Float32Array,
  cutoff: number,
  order: number,
  type: FilterType,
  sampleRate: number,
  cutoffHigh = 0
): Float32Array {
  return applyFIR(signal, designFIRKernel(cutoff, order, type, sampleRate, cutoffHigh));
}

/**
 * Returns the magnitude of a kernel's frequency response at fftSize / 2 + 1 evenly spaced frequencies from 0 to Nyquist.
 */
export function frequencyResponse(kernel: Float32Array, fftSize: number): Float32Array {
  const spectrum = zeroPaddedFFT(kernel, fftSize);
  return new Float32Array(fftSize / 2 + 1).map((_, i) => Math.hypot(spectrum[2 * i], spectrum[2 * i + 1]));
}

/**
 * Converts magnitudes to decibels. Anything below floor, including zero, becomes floor.
 */
export function toDecibels(magnitudes: Float32Array, floor: number): Float32Array {
  return magnitudes.map(magnitude => Math.max(floor, 20 * Math.log10(magnitude)));
}
