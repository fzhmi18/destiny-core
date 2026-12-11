import { required } from '../../primitives/checked.js';
import { getBranchMeta, getWuxingInteraction, type Wuxing } from '../../primitives/index.js';
import type { QuestionDomain } from '../../types/index.js';
import { mod, requireInteger, type HexagramCast } from './casting.js';
// Bottom-to-top inner and outer Najia, indexed by trigram bit mask.
const BRANCHES = [
  [7, 5, 3, 1, 11, 9],
  [0, 2, 4, 6, 8, 10],
  [2, 4, 6, 8, 10, 0],
  [5, 3, 1, 11, 9, 7],
  [4, 6, 8, 10, 0, 2],
  [3, 1, 11, 9, 7, 5],
  [1, 11, 9, 7, 5, 3],
  [0, 2, 4, 6, 8, 10],
] as const;
const STEMS = [
  [1, 9],
  [6, 6],
  [4, 4],
  [3, 3],
  [2, 2],
  [5, 5],
  [7, 7],
  [0, 8],
] as const;
export function liuyaoNajia(mask: number) {
  requireInteger(mask, 0, 63);
  return Array.from({ length: 6 }, (_, i) => {
    const trigram = i < 3 ? mask & 7 : mask >> 3;
    return {
      line: i + 1,
      stem: required(required(STEMS[trigram])[i < 3 ? 0 : 1]),
      branch: required(required(BRANCHES[trigram])[i]),
      element: getBranchMeta(required(required(BRANCHES[trigram])[i])).wuxing,
    };
  });
}
export type SixRelative = 'siblings' | 'children' | 'wealth' | 'official' | 'parents';
export function sixRelative(palace: Wuxing, line: Wuxing): SixRelative {
  const r = getWuxingInteraction(palace, line);
  return (
    {
      same: 'siblings',
      generates: 'children',
      controls: 'wealth',
      controlled_by: 'official',
      generated_by: 'parents',
    } as const
  )[r];
}
export const DOMAIN: Record<QuestionDomain, SixRelative | 'self'> = {
  career_official: 'official',
  wealth_investment: 'wealth',
  marriage_romance: 'wealth',
  health_safety: 'self',
  litigation_compete: 'official',
  travel_relocation: 'self',
  lost_property: 'wealth',
  academic_exam: 'parents',
  general_inquiry: 'self',
  cooperation_partnership: 'siblings',
};
export const GRAVE: Record<Wuxing, number> = { wood: 7, fire: 10, earth: 4, metal: 1, water: 4 };
export const ADVANCE = [
  [11, 0],
  [2, 3],
  [5, 6],
  [8, 9],
  [1, 4],
  [4, 7],
  [7, 10],
];
export function branchesClash(a: number, b: number): boolean {
  return mod(a - b, 12) === 6;
}
export function branchesCombine(a: number, b: number): boolean {
  return mod(a + b, 12) === 1;
}
export function seasonalStrength(element: Wuxing, monthBranch: number) {
  const season = getBranchMeta(monthBranch).wuxing;
  return (
    {
      same: 'wang',
      generates: 'xiang',
      generated_by: 'xiu',
      controlled_by: 'qiu',
      controls: 'si',
    } as const
  )[getWuxingInteraction(season, element)];
}
export interface LiuyaoEffect {
  tier: 1 | 2 | 3;
  source: string;
  target: string;
  kind: string;
  state: 'ACTIVE' | 'BLOCKED' | 'CONDITIONAL';
}
export interface LiuyaoInput {
  readonly cast: HexagramCast;
  readonly monthBranch: number;
  readonly dayGanzhi: number;
  readonly questionDomain: QuestionDomain;
  readonly usefulRelative?: SixRelative;
  readonly anchorUtcMs?: number;
  readonly responseDays?: number;
}
