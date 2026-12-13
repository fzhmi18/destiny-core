import { DestinyValidationError } from '../../types/errors.js';
import { overlayElementShift, overlayRelationShift } from '../kline/overlay.js';
import type { DestinyGraph } from '../../graph/types.js';
import { getWuxingInteraction, WUXING_ORDER, type Wuxing } from '../../primitives/index.js';
import type {
  B2ShishenSilingPayload,
  B4StrengthPayload,
  B6UsefulGodPayload,
} from '../../systems/bazi/index.js';
import type { ClauseKey } from '../../types/index.js';
import {
  AUSPICIOUS_81_NUMBERS,
  BUILTIN_NAMING_CHARS,
  RADICAL_WUXING_MAP,
  wugeDigitToWuxing,
  type BuiltinCharacterMeta,
} from './naming.registry.js';

export { AUSPICIOUS_81_NUMBERS, BUILTIN_NAMING_CHARS, RADICAL_WUXING_MAP, wugeDigitToWuxing };

export interface CharacterLookupRecord {
  readonly char: string;
  readonly radical?: string;
  readonly wuxing: Wuxing;
  readonly kangxiStrokes: number;
  readonly source: 'custom_adapter' | 'builtin_dictionary' | 'radical_rule' | 'unicode_heuristic';
}

export interface CharacterDictionaryAdapter {
  lookupCharacter(char: string): Omit<CharacterLookupRecord, 'source'> | undefined;
}

export interface SancaiWugeAssessment {
  readonly auxiliaryReferenceOnly: true;
  readonly confidence: 'heuristic';
  readonly tiange: number;
  readonly renge: number;
  readonly dige: number;
  readonly waige: number;
  readonly zongge: number;
  readonly sancaiElements: readonly [Wuxing, Wuxing, Wuxing];
  readonly auspiciousGridsCount: number;
  readonly sancaiFlowScore: number;
  readonly wugeScore: number;
}

export interface NaiveMissingTrapAlert {
  readonly missingElement: Wuxing;
  readonly b6Tier: 'unfavorable_ji' | 'enemy_chou';
  readonly clauseKey: ClauseKey;
}

export interface NamingProfileRecommendation {
  readonly anchoredToB6Primary: Wuxing;
  readonly recommendedPrimaryElement: Wuxing;
  readonly recommendedSecondaryElements: readonly Wuxing[];
  readonly strictlyAvoidElements: readonly Wuxing[];
  readonly climateTuningNeeded: 'warming_fire' | 'cooling_water' | 'balanced';
  readonly missingElementsInNatal: readonly Wuxing[];
  readonly naiveMissingElementTraps: readonly NaiveMissingTrapAlert[];
  readonly sampleCharactersByUsefulElement: readonly BuiltinCharacterMeta[];
}

export interface NameEvaluationReport {
  readonly targetKind: 'personal_name' | 'brand_name';
  readonly fullName: string;
  readonly anchoredToB6Primary: Wuxing;
  readonly totalScore: number;
  readonly wuxingAlignmentScore: number;
  readonly interCharacterFlowScore: number;
  readonly triggeredMissingElementTrap: boolean;
  readonly characters: readonly CharacterLookupRecord[];
  readonly sancaiWuge?: SancaiWugeAssessment;
  readonly confidence: 'heuristic';
  readonly clauseKeys: readonly ClauseKey[];
}

function clamp100(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function extractNamingBaziNodes(graph: DestinyGraph): {
  readonly b2: B2ShishenSilingPayload;
  readonly b4: B4StrengthPayload;
  readonly b6: B6UsefulGodPayload;
} {
  const byId = new Map(graph.nodes.map((n) => [n.nodeId, n.payload]));
  const b2 = byId.get('bazi:b2:shishen_siling') as unknown as B2ShishenSilingPayload | undefined;
  const b4 = byId.get('bazi:b4:strength_ledger') as unknown as B4StrengthPayload | undefined;
  const b6 = byId.get('bazi:b6:qiongtong_arbiter') as unknown as B6UsefulGodPayload | undefined;
  if (!b2 || !b4 || !b6) {
    throw new DestinyValidationError(
      'ERR_MISSING_EVIDENCE',
      'DestinyGraph must contain Bazi B2, B4, B6 nodes for NamingAdvisor.',
    );
  }
  return { b2, b4, b6 };
}

export function resolveCharacterMeta(
  char: string,
  adapter?: CharacterDictionaryAdapter,
): CharacterLookupRecord {
  const custom = adapter?.lookupCharacter(char);
  if (custom) {
    return { ...custom, source: 'custom_adapter' };
  }
  const builtin = BUILTIN_NAMING_CHARS[char];
  if (builtin) {
    return {
      char: builtin.char,
      radical: builtin.radical,
      wuxing: builtin.wuxing,
      kangxiStrokes: builtin.kangxiStrokes,
      source: 'builtin_dictionary',
    };
  }
  const directRadical = RADICAL_WUXING_MAP[char];
  if (directRadical) {
    return {
      char,
      radical: char,
      wuxing: directRadical,
      kangxiStrokes: 6,
      source: 'radical_rule',
    };
  }
  const cp = char.codePointAt(0) ?? 0x4e00;
  return {
    char,
    wuxing: WUXING_ORDER[cp % 5] as Wuxing,
    kangxiStrokes: (cp % 16) + 4,
    source: 'unicode_heuristic',
  };
}

const SANCAI_REL_POINTS: Readonly<Record<ReturnType<typeof getWuxingInteraction>, number>> = {
  generates: 45,
  same: 45,
  generated_by: 35,
  controls: 12,
  controlled_by: 12,
};

function computeWaigeNumber(
  surnameLen: number,
  givenLen: number,
  zongge: number,
  renge: number,
): number {
  if (surnameLen === 1 && givenLen === 1) {
    return 2;
  }
  const singleBonus = (surnameLen === 1 ? 1 : 0) + (givenLen === 1 ? 1 : 0);
  return Math.max(2, zongge - renge + singleBonus);
}

export function computeSancaiWuge(
  surnameRecords: readonly CharacterLookupRecord[],
  givenRecords: readonly CharacterLookupRecord[],
): SancaiWugeAssessment {
  const firstSurname = surnameRecords[0];
  const secondSurname = surnameRecords[1];
  const firstGiven = givenRecords[0];
  const secondGiven = givenRecords[1];

  const s1 = firstSurname ? firstSurname.kangxiStrokes : 1;
  const g1 = firstGiven ? firstGiven.kangxiStrokes : 1;
  const tiange = secondSurname ? s1 + secondSurname.kangxiStrokes : s1 + 1;
  const renge = (secondSurname ? secondSurname.kangxiStrokes : s1) + g1;
  const dige = secondGiven ? g1 + secondGiven.kangxiStrokes : g1 + 1;

  const zongge =
    surnameRecords.reduce((a, r) => a + r.kangxiStrokes, 0) +
    givenRecords.reduce((a, r) => a + r.kangxiStrokes, 0);
  const waige = computeWaigeNumber(surnameRecords.length, givenRecords.length, zongge, renge);

  const grids = [tiange, renge, dige, waige, zongge];
  const auspiciousGridsCount = grids.filter((g) =>
    AUSPICIOUS_81_NUMBERS.has(((g - 1) % 81) + 1),
  ).length;

  const tWx = wugeDigitToWuxing(tiange);
  const rWx = wugeDigitToWuxing(renge);
  const dWx = wugeDigitToWuxing(dige);
  const flowPts =
    SANCAI_REL_POINTS[getWuxingInteraction(tWx, rWx)] +
    SANCAI_REL_POINTS[getWuxingInteraction(rWx, dWx)];
  const sancaiFlowScore = clamp100(flowPts + 10);
  const wugeScore = clamp100(auspiciousGridsCount * 12 + sancaiFlowScore * 0.4);

  return {
    auxiliaryReferenceOnly: true,
    confidence: 'heuristic',
    tiange,
    renge,
    dige,
    waige,
    zongge,
    sancaiElements: [tWx, rWx, dWx],
    auspiciousGridsCount,
    sancaiFlowScore,
    wugeScore,
  };
}

export function recommendNamingProfile(graph: DestinyGraph): NamingProfileRecommendation {
  const { b2, b4, b6 } = extractNamingBaziNodes(graph);
  const traps: NaiveMissingTrapAlert[] = [];

  for (const miss of b4.missingElements) {
    const tier = b6.elementTiers[miss];
    if (tier === 'unfavorable_ji' || tier === 'enemy_chou') {
      traps.push({
        missingElement: miss,
        b6Tier: tier,
        clauseKey: 'bazi:naming.trap_missing_element_is_taboo',
      });
    }
  }

  const climateTuningNeeded: NamingProfileRecommendation['climateTuningNeeded'] = b2.climate
    .needsFireWarming
    ? 'warming_fire'
    : b2.climate.needsWaterCooling
      ? 'cooling_water'
      : 'balanced';

  const preferred = preferredNamingElements(graph, b6);
  const samples = Object.values(BUILTIN_NAMING_CHARS)
    .filter((c) => c.wuxing === preferred[0])
    .slice(0, 8);

  return {
    anchoredToB6Primary: b6.primaryUsefulElement,
    recommendedPrimaryElement: preferred[0] ?? b6.primaryUsefulElement,
    recommendedSecondaryElements: preferred.slice(1),
    strictlyAvoidElements: b6.tabooElements,
    climateTuningNeeded,
    missingElementsInNatal: b4.missingElements,
    naiveMissingElementTraps: traps,
    sampleCharactersByUsefulElement: samples,
  };
}

function scoreCharactersAgainstB6(
  records: readonly CharacterLookupRecord[],
  b4: B4StrengthPayload,
  b6: B6UsefulGodPayload,
): {
  readonly alignmentScore: number;
  readonly flowScore: number;
  readonly hitTrap: boolean;
} {
  if (records.length === 0) {
    return { alignmentScore: 50, flowScore: 50, hitTrap: false };
  }

  let weightSum = 0;
  let hitTrap = false;
  for (const rec of records) {
    const w = b6.finalElementWeights[rec.wuxing];
    weightSum += w;
    if (b4.missingElements.includes(rec.wuxing) && b6.tabooElements.includes(rec.wuxing)) {
      hitTrap = true;
    }
  }
  const avgWeight = weightSum / records.length;
  const alignmentScore = clamp100(56 + avgWeight * 42 - (hitTrap ? 18 : 0));

  let flowScore = 76;
  for (let i = 0; i + 1 < records.length; i += 1) {
    const cur = records[i] as CharacterLookupRecord;
    const nxt = records[i + 1] as CharacterLookupRecord;
    const rel = getWuxingInteraction(cur.wuxing, nxt.wuxing);
    if (rel === 'generates' || rel === 'same') {
      flowScore += 12;
    } else if (rel === 'controls' || rel === 'controlled_by') {
      flowScore -= 16;
    }
  }
  return { alignmentScore, flowScore: clamp100(flowScore), hitTrap };
}

export function evaluatePersonalName(
  graph: DestinyGraph,
  params: {
    readonly surname: string;
    readonly givenName: string;
    readonly dictionaryAdapter?: CharacterDictionaryAdapter;
    readonly includeSancaiWuge?: boolean;
  },
): NameEvaluationReport {
  const { b4, b6 } = extractNamingBaziNodes(graph);
  const surnameChars = Array.from(params.surname.trim());
  const givenChars = Array.from(params.givenName.trim());
  if (surnameChars.length === 0 || givenChars.length === 0) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Both surname and givenName must be non-empty strings.',
    );
  }

  const surnameRecs = surnameChars.map((c) => resolveCharacterMeta(c, params.dictionaryAdapter));
  const givenRecs = givenChars.map((c) => resolveCharacterMeta(c, params.dictionaryAdapter));
  const coreEval = scoreCharactersAgainstB6(givenRecs, b4, b6);

  const sancaiWuge = params.includeSancaiWuge
    ? computeSancaiWuge(surnameRecs, givenRecs)
    : undefined;

  // B6 Wuxing & Tiaohou dominates (>= 85%); Sancai Wuge is strictly auxiliary (<= 15%)
  const b6CoreScore =
    coreEval.alignmentScore * 0.78 +
    coreEval.flowScore * 0.22 +
    namingOverlayScore(graph, givenRecs);
  const totalScore = clamp100(
    sancaiWuge ? b6CoreScore * 0.86 + sancaiWuge.wugeScore * 0.14 : b6CoreScore,
  );

  const clauseKeys: ClauseKey[] = [
    `bazi:naming.useful_${b6.primaryUsefulElement}`,
    ...(coreEval.hitTrap ? ['bazi:naming.trap_missing_element_is_taboo' as const] : []),
    ...(sancaiWuge ? ['bazi:naming.sancai_wuge_auxiliary' as const] : []),
  ];

  return {
    targetKind: 'personal_name',
    fullName: `${params.surname.trim()}${params.givenName.trim()}`,
    anchoredToB6Primary: b6.primaryUsefulElement,
    totalScore,
    wuxingAlignmentScore: coreEval.alignmentScore,
    interCharacterFlowScore: coreEval.flowScore,
    triggeredMissingElementTrap: coreEval.hitTrap,
    characters: [...surnameRecs, ...givenRecs],
    ...(sancaiWuge !== undefined ? { sancaiWuge } : {}),
    confidence: 'heuristic',
    clauseKeys,
  };
}

export function evaluateBrandName(
  graph: DestinyGraph,
  params: {
    readonly brandName: string;
    readonly industryElement?: Wuxing;
    readonly dictionaryAdapter?: CharacterDictionaryAdapter;
  },
): NameEvaluationReport {
  const { b4, b6 } = extractNamingBaziNodes(graph);
  const chars = Array.from(params.brandName.trim());
  if (chars.length === 0) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'brandName must be a non-empty string.',
    );
  }

  const recs = chars.map((c) => resolveCharacterMeta(c, params.dictionaryAdapter));
  const coreEval = scoreCharactersAgainstB6(recs, b4, b6);
  const industryBoost =
    params.industryElement !== undefined ? b6.finalElementWeights[params.industryElement] * 10 : 0;

  const totalScore = clamp100(
    coreEval.alignmentScore * 0.75 +
      coreEval.flowScore * 0.25 +
      industryBoost +
      namingOverlayScore(graph, recs),
  );

  const clauseKeys: ClauseKey[] = [
    `bazi:naming.brand_${b6.primaryUsefulElement}`,
    ...(coreEval.hitTrap ? ['bazi:naming.trap_missing_element_is_taboo' as const] : []),
  ];

  return {
    targetKind: 'brand_name',
    fullName: params.brandName.trim(),
    anchoredToB6Primary: b6.primaryUsefulElement,
    totalScore,
    wuxingAlignmentScore: coreEval.alignmentScore,
    interCharacterFlowScore: coreEval.flowScore,
    triggeredMissingElementTrap: coreEval.hitTrap,
    characters: recs,
    confidence: 'heuristic',
    clauseKeys,
  };
}

function namingOverlayScore(
  graph: DestinyGraph,
  records: readonly CharacterLookupRecord[],
): number {
  if (records.length === 0) return 0;
  return (
    overlayRelationShift(graph) +
    records.reduce((s, r) => s + overlayElementShift(graph, r.wuxing), 0) / records.length
  );
}
function preferredNamingElements(graph: DestinyGraph, b6: B6UsefulGodPayload): readonly Wuxing[] {
  const original = [b6.primaryUsefulElement, ...b6.secondaryJoyElements];
  if (!WUXING_ORDER.some((e) => overlayElementShift(graph, e) !== 0)) return original;
  return WUXING_ORDER.filter((e) => !b6.tabooElements.includes(e)).sort(
    (a, b) =>
      b6.finalElementWeights[b] +
      overlayElementShift(graph, b) / 10 -
      (b6.finalElementWeights[a] + overlayElementShift(graph, a) / 10),
  );
}
