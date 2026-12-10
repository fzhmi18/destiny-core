import type { EdgeLifecycleState } from '../types/index.js';
import {
  classifyPositionalDistance,
  enumerateAllDrafts,
  type RawEdgeDraft,
} from './relation-draft-collector.js';
import { getBranchMeta, getStemMeta, getWuxingInteraction, type Wuxing } from './wuxing-ganzhi.js';

export { classifyPositionalDistance };
export type PositionalDistance = 'SAME_SLOT' | 'ADJACENT' | 'SEPARATED' | 'DISTANT';

export type RelationKind =
  | 'STEM_WUHE'
  | 'STEM_SICHONG'
  | 'STEM_FUYIN'
  | 'BRANCH_LIUHE'
  | 'BRANCH_SANHE'
  | 'BRANCH_BANSANHE'
  | 'BRANCH_GONGHE'
  | 'BRANCH_SANHUI'
  | 'BRANCH_ANHE'
  | 'BRANCH_LIUCHONG'
  | 'BRANCH_SANXING'
  | 'BRANCH_LIUHAI'
  | 'BRANCH_LIUPO'
  | 'BRANCH_FUYIN'
  | 'PILLAR_FUYIN'
  | 'PILLAR_FANYIN';

export interface PositionedPillarSlot {
  readonly slotId: string;
  readonly positionIndex: number;
  readonly stemIndex: number;
  readonly branchIndex: number;
}

export interface EvaluatedRelationEdge {
  readonly edgeId: string;
  readonly relationType: RelationKind;
  readonly participantSlotIds: readonly string[];
  readonly distance: PositionalDistance;
  readonly maxStepSpan: number;
  readonly state: EdgeLifecycleState;
  readonly targetWuxing?: Wuxing;
  readonly subKind?: string;
  readonly archedBranch?: number;
}

interface CollisionContext {
  readonly adjacentStemClashedSlots: ReadonlySet<string>;
  readonly adjacentBranchClashedSlots: ReadonlySet<string>;
  readonly adjacentBranchHarmonizedSlots: ReadonlySet<string>;
  readonly stemWuheCountBySlot: ReadonlyMap<string, number>;
  readonly branchLiuheCountBySlot: ReadonlyMap<string, number>;
  readonly monthBranchIndex: number | undefined;
  readonly exposedElements: ReadonlySet<Wuxing>;
}

function isCatalyzedBySeasonOrStem(
  target: Wuxing | undefined,
  monthBranchIndex: number | undefined,
  exposedElements: ReadonlySet<Wuxing>,
): boolean {
  if (!target) {
    return false;
  }
  if (exposedElements.has(target)) {
    return true;
  }
  if (monthBranchIndex === undefined) {
    return false;
  }
  const rel = getWuxingInteraction(getBranchMeta(monthBranchIndex).wuxing, target);
  return rel === 'same' || rel === 'generates';
}

function resolveWuheLifecycle(
  draft: RawEdgeDraft,
  ids: readonly string[],
  ctx: CollisionContext,
): EdgeLifecycleState {
  if (ids.some((id) => ctx.adjacentStemClashedSlots.has(id))) {
    return 'BLOCKED';
  }
  const hasJealousRivalry = ids.some((id) => (ctx.stemWuheCountBySlot.get(id) ?? 0) > 1);
  if (hasJealousRivalry || draft.distance === 'DISTANT') {
    return 'CONDITIONAL';
  }
  const catalyzed = isCatalyzedBySeasonOrStem(
    draft.targetWuxing,
    ctx.monthBranchIndex,
    ctx.exposedElements,
  );
  return draft.distance === 'ADJACENT' && catalyzed ? 'TRANSFORMED' : 'ACTIVE';
}

function resolveBranchComboLifecycle(
  draft: RawEdgeDraft,
  ids: readonly string[],
  ctx: CollisionContext,
): EdgeLifecycleState {
  const isLiuhe = draft.relationType === 'BRANCH_LIUHE';
  if (isLiuhe && ids.some((id) => ctx.adjacentBranchClashedSlots.has(id))) {
    return 'BLOCKED';
  }
  const hasJealousRivalry =
    isLiuhe && ids.some((id) => (ctx.branchLiuheCountBySlot.get(id) ?? 0) > 1);
  if (hasJealousRivalry || draft.distance === 'DISTANT') {
    return 'CONDITIONAL';
  }
  const catalyzed = isCatalyzedBySeasonOrStem(
    draft.targetWuxing,
    ctx.monthBranchIndex,
    ctx.exposedElements,
  );
  const eligible = !isLiuhe || draft.distance === 'ADJACENT';
  return eligible && catalyzed ? 'TRANSFORMED' : 'ACTIVE';
}

function resolveDraftLifecycleState(
  draft: RawEdgeDraft,
  ctx: CollisionContext,
): EdgeLifecycleState {
  const ids = draft.slots.map((s) => s.slotId);
  const rt = draft.relationType;

  if (rt === 'STEM_WUHE') {
    return resolveWuheLifecycle(draft, ids, ctx);
  }
  if (rt === 'BRANCH_LIUHE' || rt === 'BRANCH_SANHE' || rt === 'BRANCH_SANHUI') {
    return resolveBranchComboLifecycle(draft, ids, ctx);
  }
  if (rt === 'BRANCH_GONGHE') {
    return ids.some((id) => ctx.adjacentBranchClashedSlots.has(id)) ? 'BLOCKED' : 'CONDITIONAL';
  }
  if (
    rt === 'BRANCH_LIUCHONG' &&
    draft.distance !== 'ADJACENT' &&
    ids.some((id) => ctx.adjacentBranchHarmonizedSlots.has(id))
  ) {
    return 'BLOCKED';
  }
  return draft.distance === 'DISTANT' ? 'CONDITIONAL' : 'ACTIVE';
}

function recordDraftIntoContext(
  d: RawEdgeDraft,
  sets: {
    stemClash: Set<string>;
    branchClash: Set<string>;
    branchHarm: Set<string>;
    wuheCount: Map<string, number>;
    liuheCount: Map<string, number>;
  },
): void {
  const ids = d.slots.map((s) => s.slotId);
  const adj = d.distance === 'ADJACENT';
  if (adj && d.relationType === 'STEM_SICHONG') {
    ids.forEach((id) => sets.stemClash.add(id));
  } else if (adj && d.relationType === 'BRANCH_LIUCHONG') {
    ids.forEach((id) => sets.branchClash.add(id));
  } else if (adj && (d.relationType === 'BRANCH_LIUHE' || d.relationType === 'BRANCH_SANHE')) {
    ids.forEach((id) => sets.branchHarm.add(id));
  }
  if (d.relationType === 'STEM_WUHE') {
    ids.forEach((id) => sets.wuheCount.set(id, (sets.wuheCount.get(id) ?? 0) + 1));
  } else if (d.relationType === 'BRANCH_LIUHE') {
    ids.forEach((id) => sets.liuheCount.set(id, (sets.liuheCount.get(id) ?? 0) + 1));
  }
}

/**
 * Evaluates all pairwise and triad Ganzhi relations across positioned pillar slots
 * and resolves their deterministic 4-state lifecycle (`ACTIVE | TRANSFORMED | BLOCKED | CONDITIONAL`).
 */
export function evaluatePillarRelations(params: {
  readonly slots: readonly PositionedPillarSlot[];
  readonly monthBranchIndex?: number;
  readonly extraExposedStems?: readonly number[];
}): readonly EvaluatedRelationEdge[] {
  const ordered = [...params.slots].sort((a, b) => a.positionIndex - b.positionIndex);
  const drafts = enumerateAllDrafts(ordered);

  const sets = {
    stemClash: new Set<string>(),
    branchClash: new Set<string>(),
    branchHarm: new Set<string>(),
    wuheCount: new Map<string, number>(),
    liuheCount: new Map<string, number>(),
  };
  for (const d of drafts) {
    recordDraftIntoContext(d, sets);
  }

  const exposedElements = new Set<Wuxing>(ordered.map((s) => getStemMeta(s.stemIndex).wuxing));
  for (const s of params.extraExposedStems ?? []) {
    exposedElements.add(getStemMeta(s).wuxing);
  }

  const ctx: CollisionContext = {
    adjacentStemClashedSlots: sets.stemClash,
    adjacentBranchClashedSlots: sets.branchClash,
    adjacentBranchHarmonizedSlots: sets.branchHarm,
    stemWuheCountBySlot: sets.wuheCount,
    branchLiuheCountBySlot: sets.liuheCount,
    monthBranchIndex: params.monthBranchIndex,
    exposedElements,
  };

  return drafts.map((d) => {
    const participantSlotIds = d.slots.map((s) => s.slotId);
    const suffix = d.subKind ? `:${d.subKind}` : '';
    return {
      edgeId: `rel:${d.relationType.toLowerCase()}:${participantSlotIds.join('+')}${suffix}`,
      relationType: d.relationType,
      participantSlotIds,
      distance: d.distance,
      maxStepSpan: d.maxStepSpan,
      state: resolveDraftLifecycleState(d, ctx),
      ...(d.targetWuxing !== undefined ? { targetWuxing: d.targetWuxing } : {}),
      ...(d.subKind !== undefined ? { subKind: d.subKind } : {}),
      ...(d.archedBranch !== undefined ? { archedBranch: d.archedBranch } : {}),
    };
  });
}
