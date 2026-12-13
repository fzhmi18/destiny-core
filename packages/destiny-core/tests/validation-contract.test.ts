import { describe, expect, it } from 'vitest';
import { DESTINY_ERROR_CODES, DestinyValidationError } from '../src/types/index.js';
import {
  InvalidCalendarDateError,
  InvalidCoordinateError,
} from '../src/kernel/input-validation.js';
import { resolveCanonicalTimeContext, DoubleTimeCorrectionError } from '../src/kernel/index.js';
import { evaluateQimen } from '../src/systems/qimen/index.js';
import { evaluateMeihua } from '../src/systems/meihua/index.js';
import { applyRuleOverlay, executePhase3Dag } from '../src/graph/index.js';
import { createSeededRng } from '../src/kernel/index.js';
import type { RuleOverlay } from '../src/types/index.js';

describe('v1 validation and observability contracts', () => {
  const timeInput = { localIso: '2024-02-11T12:00:00', latitudeDeg: 30, longitudeDeg: 120 };
  it.each([
    { latitudeDeg: NaN, longitudeDeg: 120 },
    { latitudeDeg: 91, longitudeDeg: 120 },
    { latitudeDeg: 30, longitudeDeg: Infinity },
    { latitudeDeg: 30, longitudeDeg: -181 },
  ])('rejects public coordinates with stable code: %j', (coordinates) => {
    expect(() => resolveCanonicalTimeContext({ ...timeInput, ...coordinates })).toThrow(
      expect.objectContaining({ code: 'ERR_INVALID_COORDINATE' }),
    );
  });
  it('rejects missing divination question domains before execution', () => {
    expect(() => executePhase3Dag({ time: timeInput, systems: { qimen: {} } })).toThrow(
      expect.objectContaining({ code: 'ERR_QUESTION_DOMAIN_REQUIRED' }),
    );
  });
  it('rejects invalid random bounds with structured errors', () => {
    const rng = createSeededRng('contract');
    expect(() => rng.nextInt(0.5, 2)).toThrow(
      expect.objectContaining({ code: 'ERR_OUT_OF_RANGE' }),
    );
    expect(() => rng.nextInt(0, 2 ** 33)).toThrow(
      expect.objectContaining({ code: 'ERR_OUT_OF_RANGE' }),
    );
    expect(() => rng.nextInt(3, 2)).toThrow(
      expect.objectContaining({ code: 'ERR_INVALID_ARGUMENT' }),
    );
  });
  it('reports overlay conflicts without changing the input graph', () => {
    const graph = executePhase3Dag({ time: timeInput, systems: {} });
    const overlay: RuleOverlay = {
      overlayId: 'contract',
      lineageName: 'Contract',
      version: '1.0.0',
      rules: [],
    };
    const applied = applyRuleOverlay(graph, overlay);
    expect(() => applyRuleOverlay(applied, overlay)).toThrow(
      expect.objectContaining({ code: 'ERR_OVERLAY_CONFLICT' }),
    );
    expect(() => applyRuleOverlay(graph, { ...overlay, targetGraphHash: '0'.repeat(64) })).toThrow(
      expect.objectContaining({ code: 'ERR_OVERLAY_CONFLICT' }),
    );
    expect(graph.overlayBindings).toBeUndefined();
  });
  it.each(Object.keys(DESTINY_ERROR_CODES))('exports stable RangeError code %s', (code) => {
    const key = code as keyof typeof DESTINY_ERROR_CODES;
    const error = new DestinyValidationError(key, 'diagnostic');
    expect(error).toBeInstanceOf(RangeError);
    expect(error.code).toBe(code);
    expect(error.message).toBe('diagnostic');
  });
  it('preserves specialized classes and standardizes public failures', () => {
    expect(new InvalidCalendarDateError()).toBeInstanceOf(DestinyValidationError);
    expect(new InvalidCoordinateError('coordinate')).toMatchObject({
      code: 'ERR_INVALID_COORDINATE',
    });
    expect(new DoubleTimeCorrectionError()).toBeInstanceOf(RangeError);
    expect(() =>
      resolveCanonicalTimeContext({
        localIso: '2024-02-30T12:00:00',
        latitudeDeg: 30,
        longitudeDeg: 120,
      }),
    ).toThrow(expect.objectContaining({ code: 'ERR_INVALID_CALENDAR_DATE' }));
    const time = resolveCanonicalTimeContext({
      localIso: '2024-02-11T12:00:00',
      latitudeDeg: 30,
      longitudeDeg: 120,
      timePrecision: 'unknown_hour',
    });
    expect(() => evaluateQimen(time)).toThrow(
      expect.objectContaining({ code: 'ERR_UNKNOWN_HOUR' }),
    );
  });
  it('returns structured limitations from the bare Meihua engine', () => {
    const chart = evaluateMeihua({
      cast: { method: 'numbers', upper: 1, lower: 2, moving: 3 },
      monthBranch: 2,
    });
    expect(chart.observabilityLimitations).toEqual([
      expect.objectContaining({
        code: 'UNOBSERVABLE_MEIHUA_OMEN',
        systemId: 'meihua',
        clauseKey: 'meihua:external_omen',
      }),
    ]);
  });
});
