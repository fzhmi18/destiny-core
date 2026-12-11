import { getBranchMeta, getWuxingInteraction } from '../../primitives/index.js';
import {
  ADVANCE,
  GRAVE,
  branchesClash,
  branchesCombine,
  type LiuyaoEffect,
  type LiuyaoInput,
} from './rules.js';
import type { LiuyaoLines } from './assembly.js';
export function externalEffects(lines: LiuyaoLines, input: LiuyaoInput, day: number) {
  const effects: LiuyaoEffect[] = [];
  // Tier 1 is evaluated for original and changed lines before either may act.
  for (const l of lines)
    for (const target of [l, ...(l.transformed ? [l.transformed] : [])]) {
      const id = target === l ? `line:${l.line}` : `changed:${l.line}`;
      for (const [source, b] of [
        ['month', input.monthBranch],
        ['day', day],
      ] as const) {
        effects.push({
          tier: 1,
          source,
          target: id,
          kind: getWuxingInteraction(getBranchMeta(b).wuxing, target.element),
          state: 'ACTIVE',
        });
        if (branchesClash(b, target.branch))
          effects.push({ tier: 1, source, target: id, kind: 'clash', state: 'ACTIVE' });
        if (branchesCombine(b, target.branch))
          effects.push({ tier: 1, source, target: id, kind: 'combine', state: 'ACTIVE' });
      }
    }
  return effects;
}
export function movingEffects(lines: LiuyaoLines) {
  const effects: LiuyaoEffect[] = [];
  // Neither static nor moving originals may act on transformed lines.
  for (const s of lines.filter((l) => l.moving || l.external.hiddenMoving))
    for (const t of lines.filter((l) => l.line !== s.line)) {
      const r = getWuxingInteraction(s.element, t.element);
      if (r === 'generates' || r === 'controls')
        effects.push({
          tier: 2,
          source: `line:${s.line}`,
          target: `line:${t.line}`,
          kind: r,
          state: s.external.state,
        });
    }
  return effects;
}
export function returnEffects(lines: LiuyaoLines, voids: readonly number[]) {
  const effects: LiuyaoEffect[] = [];
  // Construction enforces positional capability: one changed source, one original target.
  for (const l of lines)
    if (l.transformed) {
      const t = l.transformed,
        kinds = [getWuxingInteraction(t.element, l.element)];
      const tags: string[] = [...kinds];
      if (branchesCombine(t.branch, l.branch)) tags.push('return_combine');
      if (branchesClash(t.branch, l.branch)) tags.push('return_clash');
      if (ADVANCE.some(([a, b]) => a === l.branch && b === t.branch)) tags.push('advance');
      if (ADVANCE.some(([a, b]) => b === l.branch && a === t.branch)) tags.push('retreat');
      if (voids.includes(t.branch)) tags.push('transform_void');
      if (t.external.monthBroken) tags.push('transform_broken');
      if (t.branch === GRAVE[l.element]) tags.push('transform_grave');
      for (const kind of tags)
        effects.push({
          tier: 3,
          source: `changed:${l.line}`,
          target: `line:${l.line}`,
          kind,
          state: t.external.state,
        });
    }
  return effects;
}
