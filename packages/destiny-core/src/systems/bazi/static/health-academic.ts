import { WUXING_ORDER, type Wuxing } from '../../../primitives/index.js';
import type { ClauseKey, ObservabilityLimitation } from '../../../types/index.js';
import { TCM_WUXING_ORGANS } from '../registries/static-diagnostics.registry.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B3RelationsZuogongPayload,
  B4StrengthPayload,
  B6UsefulGodPayload,
  B7ShenshaPayload,
  StaticDiagnosticFinding,
} from '../types.js';

function clampScore100(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

interface OrganImbalanceItem {
  readonly wuxing: Wuxing;
  readonly state: 'excess' | 'deficiency';
  readonly zangOrgan: string;
  readonly fuOrgan: string;
  readonly tissueSystem: string;
  readonly shareRatio: number;
}

function collectOrganImbalances(b4: B4StrengthPayload): {
  readonly items: readonly OrganImbalanceItem[];
  readonly clauses: readonly ClauseKey[];
} {
  const scores = b4.effectiveWuxingScores;
  const total = Math.max(
    1,
    WUXING_ORDER.reduce((acc, w) => acc + scores[w], 0),
  );
  const items: OrganImbalanceItem[] = [];
  const clauses: ClauseKey[] = [];

  for (const wx of WUXING_ORDER) {
    const share = Number((scores[wx] / total).toFixed(4));
    const tcm = TCM_WUXING_ORGANS[wx];
    if (share >= 0.36) {
      items.push({
        wuxing: wx,
        state: 'excess',
        zangOrgan: tcm.zangOrgan,
        fuOrgan: tcm.fuOrgan,
        tissueSystem: tcm.tissueSystem,
        shareRatio: share,
      });
      clauses.push(tcm.excessClauseKey);
    } else if (share <= 0.06) {
      items.push({
        wuxing: wx,
        state: 'deficiency',
        zangOrgan: tcm.zangOrgan,
        fuOrgan: tcm.fuOrgan,
        tissueSystem: tcm.tissueSystem,
        shareRatio: share,
      });
      clauses.push(tcm.deficiencyClauseKey);
    }
  }
  return { items, clauses };
}

export function evaluateHealthDiagnostic(params: {
  readonly b2: B2ShishenSilingPayload;
  readonly b4: B4StrengthPayload;
  readonly b6: B6UsefulGodPayload;
}): {
  readonly finding: StaticDiagnosticFinding;
  readonly medicalLimitation: ObservabilityLimitation;
} {
  const { b2, b4, b6 } = params;
  const { items: organImbalances, clauses } = collectOrganImbalances(b4);
  const extremeBands = new Set(['freezing', 'scorching', 'parched', 'waterlogged']);
  const climateExtreme =
    extremeBands.has(b2.climate.temperatureBand) || extremeBands.has(b2.climate.moistureBand);

  const clauseKeys: ClauseKey[] = [
    'ethics:medical_diagnosis_prohibited',
    ...clauses,
    ...(climateExtreme ? ['bazi:static.health.climate_imbalance' as const] : []),
  ];

  const medicalLimitation: ObservabilityLimitation = {
    code: 'MEDICAL_DIAGNOSIS_PROHIBITED',
    systemId: 'bazi',
    affectedNodeIds: ['bazi:static:health'],
    severity: 'critical_boundary',
    clauseKey: 'ethics:medical_diagnosis_prohibited',
  };

  return {
    finding: {
      code: 'health_constitution',
      theme: 'vitality_self',
      score: clampScore100(84 - organImbalances.length * 11 - (climateExtreme ? 9 : 0)),
      confidence: 'heuristic',
      evidenceNodeIds: [
        'bazi:b2:shishen_siling',
        'bazi:b4:strength_ledger',
        'bazi:b6:qiongtong_arbiter',
      ],
      clauseKeys,
      details: {
        anchoredToB6Primary: b6.primaryUsefulElement,
        medicalDisclaimerRequired: true,
        ethicsBoundaryCode: 'MEDICAL_DIAGNOSIS_PROHIBITED',
        ethicsClauseKey: 'ethics:medical_diagnosis_prohibited',
        temperatureBand: b2.climate.temperatureBand,
        moistureBand: b2.climate.moistureBand,
        organImbalances,
        nourishingElements: [b6.primaryUsefulElement, ...b6.secondaryJoyElements],
      },
    },
    medicalLimitation,
  };
}

export function evaluateAcademicMobilityDiagnostic(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b4: B4StrengthPayload;
  readonly b6: B6UsefulGodPayload;
  readonly b7: B7ShenshaPayload;
}): StaticDiagnosticFinding {
  const { b1, b2, b3, b4, b6, b7 } = params;
  const c = b2.shishenCounts;

  const hasWenchang = b7.hits.some((h) => h.shenshaCode === 'wenchang_guiren');
  const hasXuetangOrCiguan = b7.hits.some(
    (h) => h.shenshaCode === 'xuetang' || h.shenshaCode === 'ciguan',
  );
  const hasYima = b7.hits.some((h) => h.shenshaCode === 'yima');
  const yimaSlots = b7.hits.filter((h) => h.shenshaCode === 'yima').map((h) => h.slot);
  const yimaClashed = yimaSlots.some((slot) =>
    b3.relations.some(
      (r) =>
        r.relationType === 'BRANCH_LIUCHONG' &&
        r.state === 'ACTIVE' &&
        r.participantSlots.includes(slot),
    ),
  );
  const yearHourClash = b3.relations.some(
    (r) =>
      r.relationType === 'BRANCH_LIUCHONG' &&
      r.participantSlots.includes('year') &&
      r.participantSlots.includes('hour'),
  );

  const sealOutputPower = (c.zhengyin + c.pianyin) * 8 + (c.shishen + c.shangguan) * 7;
  const academicScore = clampScore100(
    55 +
      Math.min(24, sealOutputPower) +
      (hasWenchang ? 9 : 0) +
      (hasXuetangOrCiguan ? 7 : 0) +
      (b6.qiongtongMeritScore >= 65 ? 6 : 0),
  );

  const waterWoodFlow =
    (b4.effectiveWuxingScores.water + b4.effectiveWuxingScores.wood) /
    Math.max(1, b4.totalCapacityScore);
  const mobilityScore = clampScore100(
    42 +
      (hasYima ? 18 : 0) +
      (yimaClashed ? 14 : 0) +
      (yearHourClash ? 10 : 0) +
      waterWoodFlow * 16 +
      (c.piancai + c.shangguan) * 4,
  );

  const clauseKeys: ClauseKey[] = [
    hasWenchang ? 'bazi:static.academic.wenchang_boost' : 'bazi:static.academic.seal_output_study',
    hasYima ? 'bazi:static.mobility.yima_active' : 'bazi:static.mobility.steady_roots',
  ];

  return {
    code: 'academic_mobility',
    theme: 'mobility_change',
    score: clampScore100((academicScore + mobilityScore) / 2),
    confidence: b1.threePillarMode ? 'heuristic' : 'derived',
    evidenceNodeIds: [
      'bazi:b1:natal_chart',
      'bazi:b2:shishen_siling',
      'bazi:b3:relations_zuogong',
      'bazi:b6:qiongtong_arbiter',
      'bazi:b7:shensha',
    ],
    clauseKeys,
    details: {
      anchoredToB6Primary: b6.primaryUsefulElement,
      academicExamIndex: academicScore,
      mobilityMigrationIndex: mobilityScore,
      hasWenchang,
      hasXuetangOrCiguan,
      hasYima,
      yimaClashed,
      yearHourDistantClash: yearHourClash,
      favorableDirectionsByB6: [b6.primaryUsefulElement, ...b6.secondaryJoyElements],
    },
  };
}
