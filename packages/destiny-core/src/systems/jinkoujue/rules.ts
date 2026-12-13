import { getBranchMeta, getWuxingInteraction } from '../../primitives/wuxing-ganzhi.js';
import type { Wuxing, YinYang } from '../../primitives/wuxing-ganzhi.js';
import { required } from '../../primitives/checked.js';
export function positionStrength(element: Wuxing, monthBranch: number) {
  const relationship = getWuxingInteraction(getBranchMeta(monthBranch).wuxing, element);
  return {
    same: 'wang',
    generates: 'xiang',
    generated_by: 'xiu',
    controlled_by: 'qiu',
    controls: 'si',
  }[relationship];
}
interface Position {
  readonly role: string;
  readonly wuxing: Wuxing;
  readonly polarity: YinYang;
  readonly branchIndex: number | null;
}
function usefulPosition(positions: readonly Position[]): number {
  const yangCount = positions.filter((p) => p.polarity === 'yang').length;
  if (yangCount === 1) return positions.findIndex((p) => p.polarity === 'yang');
  if (yangCount === 3) return positions.findIndex((p) => p.polarity === 'yin');
  return yangCount === 4 ? 1 : 2;
}
/** Five motions are directed control relationships between the four positions. */
export function jinkoujueAnalysis(positions: readonly Position[]) {
  const controls = (a: number, b: number) =>
    getWuxingInteraction(required(positions[a]).wuxing, required(positions[b]).wuxing) ===
    'controls';
  const motionRules = [
    [0, 3, 'wife'],
    [1, 0, 'official'],
    [1, 2, 'thief'],
    [2, 1, 'wealth'],
    [3, 0, 'ghost'],
  ] as const;
  const motions = motionRules
    .filter(([a, b]) => controls(a, b))
    .map(([a, b, code]) => ({
      code,
      source: required(positions[a]).role,
      target: required(positions[b]).role,
      clauseKey: `jinkoujue:motion.${code}` as const,
    }));
  const general = required(positions[2]).branchIndex;
  const earth = required(positions[3]).branchIndex;
  const patterns: { code: string; clauseKey: `jinkoujue:${string}` }[] = [];
  if (general === earth) patterns.push({ code: 'fuyin', clauseKey: 'jinkoujue:pattern.fuyin' });
  if (general !== null && earth !== null && Math.abs(general - earth) === 6) {
    patterns.push({ code: 'fanyin', clauseKey: 'jinkoujue:pattern.fanyin' });
  }
  if (new Set(positions.map((p) => p.wuxing)).size === 1)
    patterns.push({ code: 'four_same_element', clauseKey: 'jinkoujue:pattern.four_same_element' });
  const index = usefulPosition(positions);
  return {
    usefulPosition: {
      index,
      role: required(positions[index]).role,
      clauseKey: 'jinkoujue:useful' as const,
    },
    motions,
    patterns,
  };
}
