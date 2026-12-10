import {
  detectBranchAnhe,
  detectBranchBanheOrGonghe,
  detectBranchLiuhe,
  detectBranchPairXing,
  detectBranchSanheTriad,
  detectBranchSanhuiTriad,
  detectBranchSanxingTriad,
  detectPillarFanyin,
  detectStemWuhe,
  isBranchFuyin,
  isBranchLiuchong,
  isBranchLiuhai,
  isBranchLiupo,
  isPillarFuyin,
  isStemFuyin,
  isStemSichong,
} from './relation-predicates.js';
import type {
  PositionalDistance,
  PositionedPillarSlot,
  RelationKind,
} from './relation-state-machine.js';
import type { Wuxing } from './wuxing-ganzhi.js';

export interface RawEdgeDraft {
  readonly relationType: RelationKind;
  readonly slots: readonly PositionedPillarSlot[];
  readonly distance: PositionalDistance;
  readonly maxStepSpan: number;
  readonly targetWuxing?: Wuxing;
  readonly subKind?: string;
  readonly archedBranch?: number;
}

export function classifyPositionalDistance(posA: number, posB: number): PositionalDistance {
  const span = Math.abs(posA - posB);
  if (span === 0) {
    return 'SAME_SLOT';
  }
  if (span === 1) {
    return 'ADJACENT';
  }
  return span === 2 ? 'SEPARATED' : 'DISTANT';
}

function collectStemAndPillarDrafts(
  a: PositionedPillarSlot,
  b: PositionedPillarSlot,
  distance: PositionalDistance,
  span: number,
): RawEdgeDraft[] {
  const pair = [a, b] as const;
  const out: RawEdgeDraft[] = [];
  const wuhe = detectStemWuhe(a.stemIndex, b.stemIndex);
  if (wuhe) {
    out.push({
      relationType: 'STEM_WUHE',
      slots: pair,
      distance,
      maxStepSpan: span,
      targetWuxing: wuhe,
    });
  }
  if (isStemSichong(a.stemIndex, b.stemIndex)) {
    out.push({ relationType: 'STEM_SICHONG', slots: pair, distance, maxStepSpan: span });
  }
  if (isStemFuyin(a.stemIndex, b.stemIndex)) {
    out.push({ relationType: 'STEM_FUYIN', slots: pair, distance, maxStepSpan: span });
  }
  if (isPillarFuyin(a, b)) {
    out.push({ relationType: 'PILLAR_FUYIN', slots: pair, distance, maxStepSpan: span });
  }
  const fanyin = detectPillarFanyin(a, b);
  if (fanyin) {
    out.push({
      relationType: 'PILLAR_FANYIN',
      slots: pair,
      distance,
      maxStepSpan: span,
      subKind: fanyin,
    });
  }
  return out;
}

function collectBranchHarmonyAndClashDrafts(
  a: PositionedPillarSlot,
  b: PositionedPillarSlot,
  distance: PositionalDistance,
  span: number,
): RawEdgeDraft[] {
  const pair = [a, b] as const;
  const out: RawEdgeDraft[] = [];
  const liuhe = detectBranchLiuhe(a.branchIndex, b.branchIndex);
  if (liuhe) {
    out.push({
      relationType: 'BRANCH_LIUHE',
      slots: pair,
      distance,
      maxStepSpan: span,
      targetWuxing: liuhe,
    });
  }
  if (isBranchLiuchong(a.branchIndex, b.branchIndex)) {
    out.push({ relationType: 'BRANCH_LIUCHONG', slots: pair, distance, maxStepSpan: span });
  }
  const anhe = detectBranchAnhe(a.branchIndex, b.branchIndex);
  if (anhe) {
    out.push({
      relationType: 'BRANCH_ANHE',
      slots: pair,
      distance,
      maxStepSpan: span,
      subKind: anhe,
    });
  }
  const banhe = detectBranchBanheOrGonghe(a.branchIndex, b.branchIndex);
  if (banhe) {
    out.push({
      relationType: banhe.subKind === 'gonghe' ? 'BRANCH_GONGHE' : 'BRANCH_BANSANHE',
      slots: pair,
      distance,
      maxStepSpan: span,
      targetWuxing: banhe.targetWuxing,
      subKind: banhe.subKind,
      ...(banhe.archedBranch !== undefined ? { archedBranch: banhe.archedBranch } : {}),
    });
  }
  return out;
}

function collectBranchFrictionDrafts(
  a: PositionedPillarSlot,
  b: PositionedPillarSlot,
  distance: PositionalDistance,
  span: number,
): RawEdgeDraft[] {
  const pair = [a, b] as const;
  const out: RawEdgeDraft[] = [];
  if (isBranchLiuhai(a.branchIndex, b.branchIndex)) {
    out.push({ relationType: 'BRANCH_LIUHAI', slots: pair, distance, maxStepSpan: span });
  }
  if (isBranchLiupo(a.branchIndex, b.branchIndex)) {
    out.push({ relationType: 'BRANCH_LIUPO', slots: pair, distance, maxStepSpan: span });
  }
  const xing = detectBranchPairXing(a.branchIndex, b.branchIndex);
  if (xing) {
    out.push({
      relationType: 'BRANCH_SANXING',
      slots: pair,
      distance,
      maxStepSpan: span,
      subKind: xing,
    });
  }
  if (isBranchFuyin(a.branchIndex, b.branchIndex)) {
    out.push({ relationType: 'BRANCH_FUYIN', slots: pair, distance, maxStepSpan: span });
  }
  return out;
}

function collectPairDrafts(a: PositionedPillarSlot, b: PositionedPillarSlot): RawEdgeDraft[] {
  const span = Math.abs(a.positionIndex - b.positionIndex);
  const distance = classifyPositionalDistance(a.positionIndex, b.positionIndex);
  return [
    ...collectStemAndPillarDrafts(a, b, distance, span),
    ...collectBranchHarmonyAndClashDrafts(a, b, distance, span),
    ...collectBranchFrictionDrafts(a, b, distance, span),
  ];
}

function collectTriadDrafts(
  a: PositionedPillarSlot,
  b: PositionedPillarSlot,
  c: PositionedPillarSlot,
): RawEdgeDraft[] {
  const triad = [a, b, c] as const;
  const positions = [a.positionIndex, b.positionIndex, c.positionIndex].sort((x, y) => x - y);
  const span = (positions[2] ?? 0) - (positions[0] ?? 0);
  const distance: PositionalDistance =
    span <= 2 ? 'ADJACENT' : span === 3 ? 'SEPARATED' : 'DISTANT';
  const out: RawEdgeDraft[] = [];

  const sanhe = detectBranchSanheTriad(a.branchIndex, b.branchIndex, c.branchIndex);
  if (sanhe) {
    out.push({
      relationType: 'BRANCH_SANHE',
      slots: triad,
      distance,
      maxStepSpan: span,
      targetWuxing: sanhe,
    });
  }
  const sanhui = detectBranchSanhuiTriad(a.branchIndex, b.branchIndex, c.branchIndex);
  if (sanhui) {
    out.push({
      relationType: 'BRANCH_SANHUI',
      slots: triad,
      distance,
      maxStepSpan: span,
      targetWuxing: sanhui,
    });
  }
  const sanxing = detectBranchSanxingTriad(a.branchIndex, b.branchIndex, c.branchIndex);
  if (sanxing) {
    out.push({
      relationType: 'BRANCH_SANXING',
      slots: triad,
      distance,
      maxStepSpan: span,
      subKind: `${sanxing}_triad`,
    });
  }
  return out;
}

export function enumerateAllDrafts(ordered: readonly PositionedPillarSlot[]): RawEdgeDraft[] {
  const drafts: RawEdgeDraft[] = [];
  for (let i = 0; i < ordered.length; i += 1) {
    for (let j = i + 1; j < ordered.length; j += 1) {
      const a = ordered[i];
      const b = ordered[j];
      if (!a || !b) {
        continue;
      }
      drafts.push(...collectPairDrafts(a, b));
      for (let k = j + 1; k < ordered.length; k += 1) {
        const c = ordered[k];
        if (c) {
          drafts.push(...collectTriadDrafts(a, b, c));
        }
      }
    }
  }
  return drafts;
}
