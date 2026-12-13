import { DestinyValidationError } from 'destiny-core/types';
import {
  executeDestinyDag,
  executePhase3Dag,
  runInvariantChecks,
  type DestinyGraph,
  type DagStepDefinition,
} from 'destiny-core/graph';
import {
  hashCanonical,
  pillarFromGanzhiIndex,
  resolveCanonicalTimeContext,
} from 'destiny-core/kernel';
import {
  deriveShishen,
  getBranchCanggan,
  detectBranchLiuhe,
  isBranchLiuchong,
} from 'destiny-core/primitives';
import { evaluateLiuyao } from 'destiny-core/systems/liuyao';
import { buildAstrologySteps, DEFAULT_ASTROLOGY_PROFILE } from 'destiny-core/systems/astrology';
import {
  CanonCaseProvenanceSchema,
  type CanonCaseRecord,
  type CanonCaseSeed,
  type CaseBuildResult,
} from './record.js';

function integer(value: number, max: number): void {
  if (!Number.isInteger(value) || value < 0 || value > max)
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'Invalid printed case integer.');
}
/** Non-historical storage anchor, never used to infer missing calendrical facts. */
const storageAnchor = () =>
  resolveCanonicalTimeContext({
    localIso: '2000-01-01T12:00:00',
    explicitUtcOffsetMinutes: 0,
    latitudeDeg: 0,
    longitudeDeg: 0,
    useTrueSolarTime: false,
  });

function printedChart(seed: CanonCaseSeed): { payload: Record<string, unknown>; tokens: string[] } {
  const input = seed.input;
  if (input.kind === 'liuyao_plate') {
    integer(input.monthBranch, 11);
    integer(input.dayGanzhi, 59);
    const { responseWindows: _windows, ...chart } = evaluateLiuyao({
      monthBranch: input.monthBranch,
      dayGanzhi: input.dayGanzhi,
      cast: { method: 'coins', lines: input.lines },
      questionDomain: 'general_inquiry',
    });
    return {
      payload: chart,
      tokens: [
        `liuyao:hex:${chart.original.mask6}`,
        `liuyao:changed:${chart.changed.mask6}`,
        `liuyao:palace:${chart.original.palaceTrigram.code}`,
        ...chart.lines.map((l) => `liuyao:relative:${l.relative}`),
      ],
    };
  }
  if (input.kind !== 'bazi_pillars') throw new TypeError('Expected printed chart.');
  if (input.pillars.length !== 4)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Four printed pillars required.');
  input.pillars.forEach((p) => integer(p, 59));
  const pillars = input.pillars.map(pillarFromGanzhiIndex);
  const dayStem = input.pillars[2] % 10;
  const shishen = pillars.map((p) => deriveShishen(dayStem, p.stemIndex));
  const relations = pillars.flatMap((a, i) =>
    pillars.slice(i + 1).map((b, j) => ({
      a: i,
      b: i + j + 1,
      liuhe: detectBranchLiuhe(a.branchIndex, b.branchIndex),
      chong: isBranchLiuchong(a.branchIndex, b.branchIndex),
    })),
  );
  return {
    payload: {
      pillars,
      shishen,
      relations,
      canggan: pillars.map((p) =>
        getBranchCanggan(p.branchIndex, seed.ruleProfile.primitives.cangganTable),
      ),
      temporalScope: 'printed_facts_only_no_siling_or_dayun',
    },
    tokens: [
      `bazi:dm:${dayStem}`,
      `bazi:month:${input.pillars[1] % 12}`,
      ...shishen.map((s) => `bazi:shishen:${s}`),
      ...relations.filter((r) => r.chong).map((r) => `bazi:chong:${r.a}:${r.b}`),
    ],
  };
}

function printedStep(seed: CanonCaseSeed): DagStepDefinition {
  const chart = printedChart(seed);
  return {
    stepId: 'case:printed',
    systemId: seed.system,
    phaseLabel: 'Printed classical facts',
    dependsOnSteps: ['00_kernel_time'],
    execute: () => ({
      nodes: [
        {
          nodeId: `${seed.system}:case:chart`,
          systemId: seed.system,
          kind: 'canonical_case_chart',
          confidence: 'derived',
          dependsOn: [],
          themeTags: [],
          ruleRefs: [],
          clauseKeys: [],
          payload: chart.payload,
        },
      ],
      discreteTokens: chart.tokens,
      limitations: [
        {
          code: 'PRINTED_FACTS_NO_HISTORICAL_INSTANT',
          systemId: seed.system,
          affectedNodeIds: [`${seed.system}:case:chart`],
          severity: 'warning',
          clauseKey: 'cases:missing_historical_instant',
        },
      ],
    }),
  };
}

function computeCaseGraph(seed: CanonCaseSeed): DestinyGraph {
  const input = seed.input;
  const expected = {
    bazi_pillars: 'bazi',
    liuyao_plate: 'liuyao',
    astrology_instant: 'astrology',
    fengshui_period: 'fengshui',
  }[input.kind];
  if (seed.system !== expected) throw new TypeError('Case system/input mismatch.');
  // Full profile content, not just a caller-chosen ID, is part of graph identity.
  const ruleProfile = { ...seed.ruleProfile, profileId: `case:${hashCanonical(seed.ruleProfile)}` };
  if (input.kind === 'astrology_instant') {
    const time = resolveCanonicalTimeContext({ ...input.time, ruleProfile });
    const houseSystem = ruleProfile.astrology.houseSystem;
    if (houseSystem === 'alcabitius' || houseSystem === 'regiomontanus')
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        'Historical Regiomontanus reconstruction is not yet supported.',
      );
    const profile = {
      ...DEFAULT_ASTROLOGY_PROFILE,
      zodiac: ruleProfile.astrology.zodiacMode,
      houseSystem,
    };
    return executeDestinyDag({
      time,
      ruleProfile,
      customSteps: buildAstrologySteps(time, profile),
    });
  }
  if (input.kind === 'fengshui_period') {
    if (!Number.isInteger(input.period) || input.period < 1 || input.period > 9)
      throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid period.');
    const time = {
      localIso: `${1864 + (input.period - 1) * 20}-07-01T12:00:00`,
      explicitUtcOffsetMinutes: 480,
      latitudeDeg: 30,
      longitudeDeg: 120,
      useTrueSolarTime: false,
    };
    return executePhase3Dag({
      time,
      ruleProfile,
      systems: {
        fengshui: { sittingDegrees: input.sittingDegrees, chartMethod: input.chartMethod },
      },
    });
  }
  return executeDestinyDag({
    time: storageAnchor(),
    ruleProfile,
    ...(seed.system === 'liuyao' ? { questionDomain: 'general_inquiry' as const } : {}),
    customSteps: [printedStep(seed)],
  });
}

export function buildCanonCase(seed: CanonCaseSeed): CaseBuildResult {
  if (!seed.caseId || !seed.sourceBook || !seed.sourceSection)
    throw new TypeError('Case provenance required.');
  CanonCaseProvenanceSchema.parse(seed.provenance);
  const graph = computeCaseGraph(seed);
  if (!runInvariantChecks(graph).passed) throw new Error(`Invalid case graph: ${seed.caseId}`);
  return {
    graph,
    record: {
      ...seed,
      schemaVersion: '1.0',
      featureSignature: graph.ragSignature,
      graphHash: graph.graphHash,
    },
  };
}

export function exportCasesJsonl(records: readonly CanonCaseRecord[]): string {
  if (new Set(records.map((r) => r.caseId)).size !== records.length)
    throw new Error('Duplicate case ID.');
  return [...records]
    .sort((a, b) => (a.caseId < b.caseId ? -1 : a.caseId > b.caseId ? 1 : 0))
    .map((r) => JSON.stringify(r) + '\n')
    .join('');
}
