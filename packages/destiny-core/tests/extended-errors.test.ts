import { expect, it } from 'vitest';
import type { CanonicalTimeContext } from '../src/kernel/index.js';
import {
  resolveCanonicalTimeContext,
  createReplayRng,
  createSamplingRecorder,
  createDrawRng,
} from '../src/kernel/index.js';
import {
  drawTarot,
  drawLenormand,
  drawRunes,
  drawJiaziOracle,
} from '../src/systems/cards/index.js';
import type { TarotSpread } from '../src/systems/cards/index.js';
import { evaluateXiaoliuren } from '../src/systems/xiaoliuren/index.js';
import { evaluateJinkoujue } from '../src/systems/jinkoujue/index.js';
import { evaluateHuangjiJingshi } from '../src/systems/huangji-jingshi/index.js';
import { evaluateWuyunLiuqi } from '../src/systems/wuyun-liuqi/index.js';
const time = resolveCanonicalTimeContext({
  localIso: '2024-02-10T23:30:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31,
  longitudeDeg: 120,
  useTrueSolarTime: false,
});
it.each([
  [() => drawTarot({ spread: 'toString' as TarotSpread, seed: 'a' }), 'ERR_INVALID_ARGUMENT'],
  [
    () => drawTarot({ spread: 'single', manualCards: [{ id: 1.5, reversed: false }] }),
    'ERR_CARD_ID',
  ],
  [() => drawLenormand({ spread: 'single', manualCardIds: [0] }), 'ERR_CARD_ID'],
  [() => drawJiaziOracle({ spread: 'three', manualCardIds: [1, 1, 1] }), 'ERR_DUPLICATE_CARD'],
  [
    () =>
      drawRunes({
        spread: 'single',
        manualCardIds: [1],
        manualCards: [{ id: 1, reversed: false }],
      }),
    'ERR_INVALID_ARGUMENT',
  ],
  [() => drawRunes({ spread: 'single', samples: [0, Infinity] }), 'ERR_INVALID_SAMPLE'],
  [() => evaluateXiaoliuren({ time, mode: 'numbers' }), 'ERR_INVALID_ARGUMENT'],
  [() => evaluateXiaoliuren({ time, mode: 'numbers', numbers: [NaN, 1, 1] }), 'ERR_OUT_OF_RANGE'],
  [() => evaluateJinkoujue({ time, mode: 'branch', branch: 12 }), 'ERR_OUT_OF_RANGE'],
  [() => evaluateJinkoujue({ time, mode: 'number', number: 0 }), 'ERR_OUT_OF_RANGE'],
  [() => evaluateJinkoujue({ time, mode: 'number' }), 'ERR_INVALID_ARGUMENT'],
  [() => evaluateJinkoujue({ time, mode: 'time', samples: [0] }), 'ERR_INVALID_ARGUMENT'],
  [() => evaluateJinkoujue({ time, mode: 'random', samples: [] }), 'ERR_SAMPLE_COUNT'],
  [() => createDrawRng({ seed: '' }), 'ERR_INVALID_ARGUMENT'],
  [() => createReplayRng([]).nextInt(0, 0), 'ERR_SAMPLES_EXHAUSTED'],
] as const)('stable structured error %#', (run, code) => {
  expect(run).toThrowError(expect.objectContaining({ code }));
});
it('all four classical APIs reject raw/unlocked contexts without correcting them', () => {
  const invalid = {} as CanonicalTimeContext;
  for (const run of [
    () => evaluateXiaoliuren({ time: invalid, mode: 'time' }),
    () => evaluateJinkoujue({ time: invalid, mode: 'time' }),
    () => evaluateHuangjiJingshi({ time: invalid, mode: 'date' }),
    () => evaluateWuyunLiuqi({ time: invalid }),
  ])
    expect(run).toThrowError(expect.objectContaining({ code: 'ERR_DOUBLE_TRUE_SOLAR_CORRECTION' }));
});
it('replay defensively copies input and recorder rejects a malformed producer', () => {
  const samples = [0.2, 0.9];
  const rng = createReplayRng(samples);
  samples[0] = 1;
  expect(rng.nextFloat()).toBe(0.2);
  expect(() => createSamplingRecorder({ nextFloat: () => NaN }).nextFloat()).toThrowError(
    expect.objectContaining({ code: 'ERR_INVALID_SAMPLE', sampleIndex: 0 }),
  );
});
it('native time modes retain the L0 audit and declared night rule without modifying context', () => {
  const before = JSON.stringify(time);
  const night = evaluateJinkoujue({ time, mode: 'time' });
  expect(night.dayNight).toMatchObject({ daytime: false, guirenStartBranch: 7, direction: -1 });
  const solar = evaluateJinkoujue({ time, mode: 'time', dayNightRule: 'solar_horizon' });
  expect(solar.dayNight.daytime).toBe(time.diurnal.isDaytime);
  evaluateXiaoliuren({ time, mode: 'time' });
  evaluateHuangjiJingshi({ time, mode: 'date' });
  evaluateWuyunLiuqi({ time });
  expect(JSON.stringify(time)).toBe(before);
});
