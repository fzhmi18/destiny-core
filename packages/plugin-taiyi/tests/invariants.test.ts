import { accumulateTaiyi, resolveTaiyiDun } from '../src/accumulation.js';
import { resolveTaiyiProfile } from '../src/foundation.js';
import { arrangeTaiyiDoorPlate, arrangeTaiyiDoorPlates } from '../src/doors.js';
import { at } from '../src/math.js';
import { executeDestinyDag } from 'destiny-core';
import { taiyiPlugin, createTaiyiWorkbench, checkTaiyiInvariants } from '../src/index.js';
import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
import {
  buildTaiyiLayout,
  buildTaiyiTopology,
  computeTaiyiCount,
  computeTaiyiThreeCounts,
  classifyTaiyiCount,
  taiyiGeneralPalace,
  buildTaiyiAuxiliaries,
  buildTaiyiAnnualDoors,
  TaiyiRuleProfileSchema,
  calculateTaiyi,
} from '../src/index.js';

it('conserves 72 bureaus, eight stations, three years per station and all count/general identities', () => {
  for (const dun of ['yang', 'yin'] as const) {
    const palaces = new Map<number, number>();
    for (let bureau = 1; bureau <= 72; bureau++) {
      const layout = buildTaiyiLayout(bureau, dun);
      palaces.set(layout.taiyiPalace, (palaces.get(layout.taiyiPalace) ?? 0) + 1);
      const counts = computeTaiyiThreeCounts(layout, TaiyiRuleProfileSchema.parse({}));
      for (const count of [counts.host, counts.guest, counts.fixed]) {
        if (!count) throw new Error('Orthodox counts must exist');
        expect(count.total).toBe(count.ledger.reduce((sum, step) => sum + step.contribution, 0));
        expect(count.general).toBe(count.total % 10 || count.total % 9 || 9);
        expect(count.deputy).toBe((count.general * 3) % 10);
        expect(count.ledger.at(-1)?.runningTotal).toBe(count.total);
      }
    }
    expect([...palaces.keys()].sort()).toEqual([1, 2, 3, 4, 6, 7, 8, 9]);
    expect([...palaces.values()]).toEqual(Array(8).fill(9));
  }
});
it('retains a unique L1 ring with Taiyi-specific numbering and deity labels', () => {
  const ring = buildTaiyiTopology();
  expect(new Set(ring.map((r) => r.ringIndex)).size).toBe(16);
  expect(ring.filter((r) => r.interstitial)).toHaveLength(8);
  expect(ring[1]).toMatchObject({ slotCode: 'chou', deityCode: 'yangde', palace: null });
  expect(ring[14]).toMatchObject({ slotCode: 'qian', deityCode: 'yinde', palace: 1 });
});
it('distinguishes uncomputable central variants from zero-valued classical counts', () => {
  const layout = buildTaiyiLayout(13, 'yang', 'include_five');
  const counts = computeTaiyiThreeCounts(
    layout,
    TaiyiRuleProfileSchema.parse({ middlePalacePolicy: 'include_five' }),
  );
  expect(layout.taiyiPalace).toBe(5);
  expect(counts.host).toBeNull();
  expect(() => computeTaiyiCount(0, 5)).toThrow();
});
it('classifies the explicit 15/16 cutoff and classical three deficiencies', () => {
  expect(classifyTaiyiCount(15).length).toBe('short');
  expect(classifyTaiyiCount(16).length).toBe('long');
  expect(classifyTaiyiCount(1)).toMatchObject({ noHeaven: true, noEarth: true, noHuman: true });
  expect(classifyTaiyiCount(10)).toMatchObject({ noHeaven: false, noEarth: false, noHuman: true });
  expect(classifyTaiyiCount(33)).toMatchObject({
    harmonyGrade: 'upper',
    compoundClass: 'repeated_yang',
  });
  expect([10, 20, 30, 40].map(taiyiGeneralPalace)).toEqual([1, 2, 3, 4]);
});
it('reproduces independent auxiliary anchors and annual duty-door anchors', () => {
  const auxiliary = buildTaiyiAuxiliaries(724);
  expect(auxiliary.junji).toMatchObject({ branch: 6, yearInStation: 11 });
  expect(buildTaiyiAuxiliaries(714).junji.branch).toBe(6);
  expect(buildTaiyiAnnualDoors(724, 1)?.duty).toBe('kai');
  expect(buildTaiyiAnnualDoors(754, 1)?.duty).toBe('xiu');
  expect(buildTaiyiAnnualDoors(724, 1)?.placements).toHaveLength(8);
});
it('runs every calculation mode and rejects unknown hour and legacy conflicts', () => {
  const known = resolveCanonicalTimeContext({
    localIso: '2024-08-12T10:30:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.23,
    longitudeDeg: 121.47,
  });
  for (const calcMode of ['year', 'month', 'day', 'hour', 'life_chart'] as const) {
    const result = calculateTaiyi(
      known,
      { gender: 'male' },
      TaiyiRuleProfileSchema.parse({ calcMode }),
    );
    expect(result.foundation.accumulation.selected === null).toBe(calcMode === 'life_chart');
    if (calcMode === 'life_chart')
      expect(result.foundation.lifeChart?.humanPalaces).toHaveLength(12);
  }
  const unknown = resolveCanonicalTimeContext({
    localIso: '2024-08-12T10:30:00',
    timePrecision: 'unknown_hour',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.23,
    longitudeDeg: 121.47,
  });
  expect(() =>
    calculateTaiyi(unknown, {}, TaiyiRuleProfileSchema.parse({ calcMode: 'hour' })),
  ).toThrow(/known L0 hour/);
  expect(() =>
    calculateTaiyi(known, { accumulationScale: 'month' }, TaiyiRuleProfileSchema.parse({})),
  ).toThrow(/agree/);
});

it('rejects invalid dates, door names, lookup indexes and incompatible natal inputs', () => {
  expect(() => resolveTaiyiDun(Number.NaN)).toThrow(/UTC/);
  expect(() => resolveTaiyiDun(9e20)).toThrow(/UTC/);
  expect(() => at([], 0)).toThrow(/index/);
  expect(() => arrangeTaiyiDoorPlate(1, 'missing')).toThrow(/duty door/);
  const profile = TaiyiRuleProfileSchema.parse({});
  expect(() => resolveTaiyiProfile({ enableRendaoNatal: true }, profile)).toThrow(/life_chart/);
  expect(() =>
    accumulateTaiyi(knownTime(), {
      ...profile,
      epochSystem: 'custom_epoch',
      customEpochOffset: undefined,
    }),
  ).toThrow(/offset/);
  expect(() => buildTaiyiLayout(1, 'invalid' as 'yang')).toThrow(/dun/);
  expect(taiyiGeneralPalace(90)).toBe(9);
});
function knownTime(localIso = '2024-08-12T10:30:00') {
  return resolveCanonicalTimeContext({
    localIso,
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.23,
    longitudeDeg: 121.47,
  });
}
it('propagates explicit year boundaries and absent natal inputs without guessing', () => {
  const profile = TaiyiRuleProfileSchema.parse({});
  const january = knownTime('2024-01-10T10:30:00');
  expect(accumulateTaiyi(january, profile).ceYear).toBe(2023);
  expect(accumulateTaiyi(january, { ...profile, yearBoundary: 'civil_january' }).ceYear).toBe(2024);
  const december = knownTime('2024-12-21T10:30:00');
  expect(accumulateTaiyi(december, profile).months).toBeGreaterThan(
    accumulateTaiyi(january, profile).months,
  );
  expect(() => calculateTaiyi(january, {}, { ...profile, calcMode: 'life_chart' })).toThrow(
    /explicit gender/,
  );
});
it('preserves central-palace null counts through door plates and computed charts', () => {
  const profile = TaiyiRuleProfileSchema.parse({ middlePalacePolicy: 'include_five' });
  const counts = computeTaiyiThreeCounts(buildTaiyiLayout(13, 'yang', 'include_five'), profile);
  expect(arrangeTaiyiDoorPlates(5, 'kai', counts)).toMatchObject({
    host: null,
    guest: null,
    fixed: null,
    taiyi: { available: false },
  });
  const central = calculateTaiyi(
    knownTime(),
    {},
    {
      ...profile,
      epochSystem: 'custom_epoch',
      customEpochOffset: -2011,
      yearBoundary: 'civil_january',
    },
  );
  expect(central.foundation.layout?.taiyiPalace).toBe(5);
  expect(central.counts?.status).toBe('central_variant_count_undefined');
  expect(central.strategy).toMatchObject({ classicalWinner: null, countAdvantage: 'unknown' });
});
it('emits variant limitations and detects extra, missing and malformed Taiyi evidence', () => {
  const time = {
    localIso: '2024-08-12T10:30:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.23,
    longitudeDeg: 121.47,
  };
  const graph = executeDestinyDag({
    time,
    plugins: [taiyiPlugin],
    systemOptions: {
      taiyi: {
        calcMode: 'hour',
        epochSystem: 'jinjing_shijing',
        countDirection: 'follow_dun',
        middlePalacePolicy: 'include_five',
      },
    },
  });
  const codes = graph.observabilityLimitations.map((l) => l.code);
  expect(codes).toEqual(
    expect.arrayContaining([
      'TAIYI_REQUESTED_EPOCH_VARIANT',
      'TAIYI_REVERSED_COUNT_VARIANT',
      'TAIYI_CENTRAL_PALACE_VARIANT',
      'TAIYI_DAY_ANCHOR_PENDING_COLLATION',
    ]),
  );
  expect(checkTaiyiInvariants({ ...graph, activeSystems: [] })).toEqual([]);
  expect(
    checkTaiyiInvariants({
      ...graph,
      nodes: graph.nodes.filter((n) => n.nodeId !== 'taiyi:TY4'),
    })[0]?.code,
  ).toBe('INV_TAIYI_MALFORMED');
  const extra = graph.nodes.find((n) => n.nodeId === 'taiyi:TY1');
  if (!extra) throw new Error('Missing fixture node');
  expect(
    checkTaiyiInvariants({
      ...graph,
      nodes: [...graph.nodes, { ...extra, nodeId: 'taiyi:extra' }],
    }).some((v) => v.code === 'INV_TAIYI_UNEXPECTED_EVIDENCE'),
  ).toBe(true);
  expect(() => createTaiyiWorkbench({ ...graph, nodes: [] })).toThrow(/Missing Taiyi/);
});
