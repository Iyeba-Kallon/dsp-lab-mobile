import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { parseSavedSignals } from './savedSignals.ts';

const signal = { id: '1', name: 'Tuning fork', type: 'sine', frequency: 440, amplitude: 0.8, sampleRate: 44100 };

describe('parseSavedSignals', () => {
  test('restores saved configurations', () => {
    assert.deepEqual(parseSavedSignals(JSON.stringify([signal])), [signal]);
  });

  test('is empty when nothing is stored or the data is malformed', () => {
    for (const json of [null, '', '{oops', 'null', '{}', '42']) {
      assert.deepEqual(parseSavedSignals(json), [], String(json));
    }
  });

  test('skips invalid entries and keeps the valid ones', () => {
    const invalid = [
      null,
      'text',
      {},
      { ...signal, id: 7 },
      { ...signal, type: 'triangle' },
      { ...signal, frequency: '440' },
      { ...signal, frequency: 5000 },
      { ...signal, amplitude: null },
      { ...signal, amplitude: -1 },
      { ...signal, sampleRate: 1 },
    ];
    assert.deepEqual(parseSavedSignals(JSON.stringify([...invalid, signal])), [signal]);
  });
});
