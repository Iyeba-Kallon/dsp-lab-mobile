import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { plotPoints } from './chart.ts';
import { computeFFT, generateSignal, SignalType } from './dsp.ts';

const area = { width: 200, height: 100, xMax: 20, yMin: -1, yMax: 1 };

describe('plotPoints', () => {
  test('places time and amplitude on the axes', () => {
    assert.deepEqual(plotPoints([1, 0, -1], 10, area), [
      { x: 0, y: 0 },
      { x: 100, y: 50 },
      { x: 200, y: 100 },
    ]);
  });

  test('draws every sample up to xMax and none past it', () => {
    assert.equal(plotPoints(new Float32Array(1024), 1000 / 8000, area).length, 161);
    assert.equal(plotPoints(new Float32Array(40), 1000 / 8000, area).length, 40);
  });

  test('draws silence as a centre line and an empty signal as nothing', () => {
    assert.ok(plotPoints(new Float32Array(20), 1, area).every(point => point.y === 50));
    assert.deepEqual(plotPoints([], 1, area), []);
  });

  test('keeps every spectral peak at its own frequency and height', () => {
    const spectrumArea = { width: 400, height: 100, xMax: 4000, yMin: 0, yMax: 1 };
    // 468.75 Hz is bin 60, which the old chart skipped.
    for (const frequency of [0, 468.75, 1000, 3992.1875, 4000]) {
      const tone = generateSignal(SignalType.SINE, frequency, 0.8, 8000, 1024, 0.25);
      const { magnitudes, frequencies } = computeFFT(tone, 8000);
      const points = plotPoints(magnitudes, frequencies[1], spectrumArea);
      assert.equal(points.length, 513);
      const peak = points.reduce((a, b) => (b.y < a.y ? b : a));
      assert.ok(Math.abs(peak.x - frequency / 10) < 1e-9, `${frequency} Hz drawn at ${peak.x * 10} Hz`);
      assert.ok(Math.abs(peak.y - 20) < 1e-3, `${frequency} Hz drawn at height ${peak.y}`);
    }
  });
});
