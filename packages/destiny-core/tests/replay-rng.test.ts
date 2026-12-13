import { expect, it } from 'vitest';
import { createReplayRng, createSamplingRecorder, createSeededRng } from '../src/kernel/index.js';

it('records exact samples and indices, with isolated snapshots', () => {
  const rng = createReplayRng([0, 0.5, 0.999]);
  expect(rng.nextInt(1, 78)).toBe(1);
  expect(rng.nextFloat()).toBe(0.5);
  const snapshot = rng.records;
  expect(rng.nextInt(1, 24)).toBe(24);
  expect(snapshot).toHaveLength(2);
  expect(rng.records).toEqual([0, 0.5, 0.999].map((value, index) => ({ value, index })));
  expect(() => rng.nextFloat()).toThrowError(
    expect.objectContaining({ code: 'ERR_SAMPLES_EXHAUSTED', sampleIndex: 3 }),
  );
});

it.each([NaN, Infinity, -0.1, 1])('rejects invalid sample %s', (value) => {
  expect(() => createReplayRng([0, value])).toThrowError(
    expect.objectContaining({ code: 'ERR_INVALID_SAMPLE', sampleIndex: 1 }),
  );
});

it('replays seeded sampling without changing the seeded generator', () => {
  const rng = createSamplingRecorder(createSeededRng('test'));
  const values = Array.from({ length: 12 }, () => rng.nextInt(1, 60));
  const replay = createReplayRng(rng.records.map((r) => r.value));
  expect(Array.from({ length: 12 }, () => replay.nextInt(1, 60))).toEqual(values);
  expect(() => replay.nextInt(2, 1)).toThrowError(
    expect.objectContaining({ code: 'ERR_OUT_OF_RANGE' }),
  );
});
