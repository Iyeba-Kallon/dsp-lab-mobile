import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import * as dsp from './dsp.ts';

const { SINE, SQUARE, SAWTOOTH } = dsp.SignalType;
const FS = 8000;

// Signals are stored as 32-bit floats, so sums over ~1000 samples are good to about 1e-6.
const TOLERANCE = 1e-6;

function assertClose(actual: number, expected: number, tolerance = TOLERANCE) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${expected} ± ${tolerance}, got ${actual}`);
}

function assertAllClose(actual: ArrayLike<number>, expected: ArrayLike<number>, tolerance = TOLERANCE) {
  assert.equal(actual.length, expected.length);
  for (let i = 0; i < expected.length; i++) assertClose(actual[i], expected[i], tolerance);
}

function sine(frequency: number, amplitude: number, length = 1024) {
  return dsp.generateSignal(SINE, frequency, amplitude, FS, length);
}

function dftMagnitude(signal: ArrayLike<number>, cyclesPerSample: number) {
  let re = 0;
  let im = 0;
  for (let n = 0; n < signal.length; n++) {
    const angle = 2 * Math.PI * cyclesPerSample * n;
    re += signal[n] * Math.cos(angle);
    im -= signal[n] * Math.sin(angle);
  }
  return Math.hypot(re, im);
}

type FilterType = Parameters<typeof dsp.applyFIRFilter>[3];

function impulseResponse(type: FilterType, order: number, cutoff: number, cutoffHigh?: number) {
  const impulse = new Float32Array(order + 1);
  impulse[0] = 1;
  return dsp.applyFIRFilter(impulse, cutoff, order, type, FS, cutoffHigh);
}

describe('generateSignal', () => {
  test('sine matches A sin(2πfn/fs)', () => {
    const h = 0.5 * Math.SQRT1_2;
    assertAllClose(dsp.generateSignal(SINE, 1000, 0.5, FS, 8), [0, h, 0.5, h, 0, -h, -0.5, -h]);
  });

  test('square spends exactly half of each period high', () => {
    for (const frequency of [250, 500, 1000, 2000]) {
      const period = FS / frequency;
      const signal = dsp.generateSignal(SQUARE, frequency, 1, FS, period * 50);
      signal.forEach((value, n) => assert.equal(value, n % period < period / 2 ? 1 : -1, `${frequency} Hz, n=${n}`));
    }
  });

  test('sawtooth rises linearly from -A and wraps', () => {
    const period = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75];
    assertAllClose(dsp.generateSignal(SAWTOOTH, 1000, 1, FS, 16), [...period, ...period]);
  });

  test('periods need not be a whole number of samples', () => {
    assert.deepEqual([...dsp.generateSignal(SQUARE, 3000, 1, FS, 8)], [1, 1, -1, 1, -1, -1, 1, -1]);
  });

  test('a quarter-cycle start phase gives a cosine', () => {
    assertAllClose(dsp.generateSignal(SINE, 2000, 1, FS, 4, 0.25), [1, 0, -1, 0]);
  });

  test('returns the requested number of samples', () => {
    assert.equal(sine(440, 1, 0).length, 0);
    assert.equal(sine(440, 1, 7).length, 7);
  });

  test('rejects invalid parameters', () => {
    const invalid: [number, number, number, number][] = [
      [-1, 1, FS, 8], [NaN, 1, FS, 8], [440, Infinity, FS, 8], [440, 1, 0, 8], [440, 1, NaN, 8], [440, 1, FS, -1], [440, 1, FS, 1.5],
    ];
    for (const args of invalid) {
      assert.throws(() => dsp.generateSignal(SINE, ...args), RangeError, String(args));
    }
  });
});

describe('computeFFT', () => {
  test('bins run from DC to Nyquist in steps of fs / fftSize', () => {
    const { frequencies, magnitudes } = dsp.computeFFT(new Float32Array(1024), FS);
    assert.equal(magnitudes.length, 513);
    assert.equal(frequencies[1], 7.8125);
    assert.equal(frequencies[512], 4000);
  });

  test('reads the amplitude of DC, bin-centred tones and Nyquist', () => {
    const a = sine(500, 0.8);
    const b = sine(1000, 0.3);
    const signal = a.map((value, n) => 0.5 + value + b[n] + 0.2 * (-1) ** n);
    const expected = new Array(513).fill(0);
    expected[0] = 0.5;
    expected[64] = 0.8;
    expected[128] = 0.3;
    expected[512] = 0.2;
    assertAllClose(dsp.computeFFT(signal, FS).magnitudes, expected);
  });

  test('zero-padding does not change the amplitude', () => {
    const { magnitudes, frequencies } = dsp.computeFFT(sine(500, 0.8, 600), FS);
    assert.equal(frequencies[64], 500);
    assertClose(magnitudes[64], 0.8);
  });

  test('an off-bin tone peaks in the nearest bin but leaks amplitude', () => {
    const { magnitudes } = dsp.computeFFT(sine(440, 1), FS);
    const peak = Math.max(...magnitudes);
    assert.equal(magnitudes.indexOf(peak), 56);
    // Worst case, halfway between bins, is 2/π of the true amplitude.
    assert.ok(peak > 2 / Math.PI - 0.01 && peak < 1);
  });

  test('matches a direct DFT for any length', () => {
    for (const length of [1, 2, 3, 4, 5, 8, 16, 31, 64, 100, 512]) {
      const signal = Float32Array.from({ length }, (_, n) => Math.sin(n * n) + 0.3);
      const { magnitudes, frequencies } = dsp.computeFFT(signal, FS);
      const last = magnitudes.length - 1;
      magnitudes.forEach((magnitude, k) => {
        const sides = k === 0 || k === last ? 1 : 2;
        assertClose(magnitude, (sides * dftMagnitude(signal, frequencies[k] / FS)) / length);
      });
    }
  });

  test('an empty signal has an empty spectrum', () => {
    assert.deepEqual(dsp.computeFFT(new Float32Array(0), FS), { frequencies: [], magnitudes: [] });
  });

  test('rejects an invalid sample rate', () => {
    assert.throws(() => dsp.computeFFT(new Float32Array(8), 0), RangeError);
  });
});

describe('RMS, peak and mean', () => {
  test('match known values', () => {
    assertClose(dsp.computeRMS(sine(500, 0.8)), 0.8 / Math.SQRT2);
    assertClose(dsp.computePeak(new Float32Array([0.25, -0.75, 0.5])), 0.75);
    assertClose(dsp.computeMean(new Float32Array([1, 2, -6])), -1);
  });

  test('are zero for an empty signal', () => {
    const empty = new Float32Array(0);
    assert.deepEqual([dsp.computeRMS(empty), dsp.computePeak(empty), dsp.computeMean(empty)], [0, 0, 0]);
  });

  test('do not hide NaN samples', () => {
    const signal = new Float32Array([0.5, NaN, 0.25]);
    assert.ok(Number.isNaN(dsp.computeRMS(signal)));
    assert.ok(Number.isNaN(dsp.computePeak(signal)));
  });
});

describe('applyFIRFilter', () => {
  test('coefficients match scipy.signal.firwin (Hamming, 9 taps)', () => {
    const reference: [FilterType, number[], number?][] = [
      ['lowpass', [0, 0.019096925, 0.101875313, 0.230856124, 0.296343274]],
      ['highpass', [0, -0.016113029, -0.085957288, -0.194784837, 0.750118844]],
      ['bandpass', [0, -0.076994962, -0.1701344, 0.159694107, 0.494900908], 2000],
    ];
    for (const [type, half, cutoffHigh] of reference) {
      assertAllClose(impulseResponse(type, 8, 1000, cutoffHigh), [...half, ...half.slice(0, -1).reverse()]);
    }
  });

  const responses: [FilterType, number, number | undefined, number[], number[], number][] = [
    // type, cutoff, high cutoff, passband Hz, stopband Hz, frequency of exactly unit gain
    ['lowpass', 1000, undefined, [0, 400, 700], [1300, 2000, 4000], 0],
    ['highpass', 1000, undefined, [1300, 2000, 4000], [0, 400, 700], 4000],
    ['bandpass', 1000, 2000, [1300, 1500, 1700], [0, 700, 2300, 4000], 1500],
  ];
  for (const [type, cutoff, cutoffHigh, passband, stopband, reference] of responses) {
    test(`${type} passes, stops and halves where it should (order 64)`, () => {
      const kernel = impulseResponse(type, 64, cutoff, cutoffHigh);
      const gain = (frequency: number) => dftMagnitude(kernel, frequency / FS);
      assertClose(gain(reference), 1);
      // A Hamming design has about 0.2% ripple, and its gain at each cutoff is 0.5 (-6 dB).
      for (const frequency of passband) assertClose(gain(frequency), 1, 0.005);
      for (const frequency of stopband) assertClose(gain(frequency), 0, 0.005);
      for (const frequency of [cutoff, cutoffHigh ?? cutoff]) assertClose(gain(frequency), 0.5, 0.01);
    });
  }

  test('a short high-pass leaks DC because its transition band is wide', () => {
    const dcGain = (order: number) => dftMagnitude(impulseResponse('highpass', order, 200), 0);
    assert.ok(dcGain(16) > 0.5);
    assert.ok(dcGain(256) < 0.005);
  });

  test('is causal: the output settles after `order` samples and is delayed by order / 2', () => {
    const step = dsp.applyFIRFilter(new Float32Array(100).fill(1), 1000, 32, 'lowpass', FS);
    assert.equal(step.length, 100);
    assert.ok(Math.abs(step[0]) < 0.01);
    step.subarray(32).forEach(value => assertClose(value, 1));

    const input = sine(500, 1, 200);
    const output = dsp.applyFIRFilter(input, 1000, 32, 'lowpass', FS);
    assertAllClose(output.subarray(32), input.subarray(16, 184), 0.005);
  });

  test('rejects invalid designs', () => {
    const signal = new Float32Array(8);
    const invalid: [number, number, FilterType, number, number?][] = [
      [0, 32, 'lowpass', FS], [4000, 32, 'highpass', FS], [NaN, 32, 'lowpass', FS], [1000, 32, 'lowpass', 0],
      [1000, 0, 'lowpass', FS], [1000, 7, 'highpass', FS], [1000, 32, 'bandpass', FS], [2000, 32, 'bandpass', FS, 1000],
      [1000, 32, 'bandpass', FS, 4000],
    ];
    for (const args of invalid) {
      assert.throws(() => dsp.applyFIRFilter(signal, ...args), RangeError, String(args));
    }
  });
});

describe('frequencyResponse', () => {
  test('a two-tap average follows cos(w / 2), reaching zero at Nyquist', () => {
    const response = dsp.frequencyResponse(new Float32Array([0.5, 0.5]), 8);
    assertAllClose(response, [0, 1, 2, 3, 4].map(i => Math.cos((i * Math.PI) / 8)));
  });

  test('predicts the gain measured by filtering a tone', () => {
    const response = dsp.frequencyResponse(dsp.designFIRKernel(1000, 32, 'lowpass', FS), 1024);
    for (const bin of [56, 128, 192]) {
      const frequency = (bin * FS) / 1024;
      const output = dsp.applyFIRFilter(sine(frequency, 1, 1056), 1000, 32, 'lowpass', FS);
      const gain = dsp.computeRMS(output.subarray(32)) * Math.SQRT2;
      assertClose(response[bin], gain, 1e-5);
    }
  });

  test('decibels stop at the floor, including for zero', () => {
    assertAllClose(dsp.toDecibels(new Float32Array([1, 0.1, 1e-9, 0]), -80), [0, -20, -80, -80], 1e-5);
  });
});

describe('mixing and clipping', () => {
  const ones = new Float32Array([1, -1, 0.5]);

  test('applies gains and sums without clamping', () => {
    assertAllClose(dsp.mixSignals([ones, ones], [1, 0.5]), [1.5, -1.5, 0.75]);
  });

  test('treats a shorter signal as silent past its end', () => {
    assertAllClose(dsp.mixSignals([ones, new Float32Array([1])], [1, 1]), [2, -1, 0.5]);
  });

  test('opposite signals cancel to silence', () => {
    const mix = dsp.mixSignals([ones, ones], [1, -1]);
    assert.equal(dsp.computePeak(mix), 0);
    assert.equal(dsp.detectClipRatio(mix), 0);
  });

  test('only samples beyond ±1 are clipped', () => {
    assert.equal(dsp.detectClipRatio(new Float32Array([1, -1, 0, 0.5])), 0);
    assert.equal(dsp.detectClipRatio(new Float32Array([1.01, -1.01, 1, 0])), 0.5);
    assert.equal(dsp.detectClipRatio(new Float32Array(0)), 0);
  });

  test('NaN samples are not reported as within range', () => {
    assert.equal(dsp.detectClipRatio(new Float32Array([NaN, 0.5])), 0.5);
  });

  test('gains that add up to 1 do not clip', () => {
    for (let a = 0; a <= 100; a++) {
      for (let b = 0; a + b <= 100; b++) {
        const one = new Float32Array([1]);
        const mix = dsp.mixSignals([one, one, one], [a * 0.01, b * 0.01, (100 - a - b) * 0.01]);
        assert.equal(dsp.detectClipRatio(mix), 0, `${a}, ${b}`);
      }
    }
  });

  test('clampSignal limits samples to ±1', () => {
    assertAllClose(dsp.clampSignal(new Float32Array([1.5, -2, 0.25])), [1, -1, 0.25]);
  });

  test('mixing nothing gives an empty signal, and every signal needs a finite gain', () => {
    assert.equal(dsp.mixSignals([], []).length, 0);
    assert.throws(() => dsp.mixSignals([ones, ones], [1]), RangeError);
    assert.throws(() => dsp.mixSignals([ones], [NaN]), RangeError);
  });
});

describe('aliasFrequency', () => {
  test('folds around multiples of the Nyquist frequency', () => {
    const cases = [[0, 0], [1500, 1500], [2000, 2000], [2500, 1500], [3000, 1000], [4000, 0], [5000, 1000], [6000, 2000], [7000, 1000]];
    for (const [frequency, alias] of cases) assert.equal(dsp.aliasFrequency(frequency, 4000), alias);
  });

  test('a tone and its alias give the same samples, up to sign', () => {
    for (let frequency = 100; frequency <= 8000; frequency += 50) {
      const original = dsp.generateSignal(SINE, frequency, 1, 4000, 80);
      const alias = dsp.generateSignal(SINE, dsp.aliasFrequency(frequency, 4000), 1, 4000, 80);
      const sign = Math.sign(original[1] * alias[1]) || 1;
      assertAllClose(original, alias.map(value => sign * value));
    }
  });

  test('aliasPhase makes the alias match the samples exactly', () => {
    for (const phase of [0, 0.1, 0.25]) {
      for (let frequency = 100; frequency <= 8000; frequency += 50) {
        const original = dsp.generateSignal(SINE, frequency, 1, 4000, 40, phase);
        const aliased = dsp.aliasFrequency(frequency, 4000);
        assertAllClose(dsp.generateSignal(SINE, aliased, 1, 4000, 40, dsp.aliasPhase(frequency, 4000, phase)), original);
      }
    }
  });

  test('samples taken at exactly Nyquist depend on phase', () => {
    for (const phase of [0, 0.125, 0.25]) {
      const samples = dsp.generateSignal(SINE, 2000, 1, 4000, 128, phase);
      assertClose(dsp.computePeak(samples), Math.sin(2 * Math.PI * phase));
    }
  });

  test('a sine at exactly Nyquist is sampled only at its zero crossings', () => {
    assertClose(dsp.computePeak(dsp.generateSignal(SINE, 2000, 1, 4000, 128)), 0);
  });

  test('rejects invalid parameters', () => {
    assert.throws(() => dsp.aliasFrequency(-1, 4000), RangeError);
    assert.throws(() => dsp.aliasFrequency(1000, 0), RangeError);
  });
});

describe('convolve', () => {
  const convolve = (x: number[], h: number[]) => [...dsp.convolve(new Float32Array(x), new Float32Array(h))];

  test('matches hand-worked values in either order', () => {
    assert.deepEqual(convolve([1, 2, 3], [0, 1, 0.5]), [0, 1, 2.5, 4, 1.5]);
    assert.deepEqual(convolve([1, -2, 3, -4], [-1, 2]), [-1, 4, -7, 10, -8]);
    assert.deepEqual(convolve([-1, 2], [1, -2, 3, -4]), [-1, 4, -7, 10, -8]);
  });

  test('an impulse returns the other signal, delayed', () => {
    assert.deepEqual(convolve([3, -1, 2], [1]), [3, -1, 2]);
    assert.deepEqual(convolve([0, 0, 1], [3, -1, 2]), [0, 0, 3, -1, 2]);
  });

  test('an empty input gives an empty output', () => {
    assert.deepEqual(convolve([], []), []);
    assert.deepEqual(convolve([1, 2], []), []);
    assert.deepEqual(convolve([], [1, 2]), []);
  });
});
