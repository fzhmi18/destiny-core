import { at, integer } from './math.js';
import {
  RENDAO_DAY_HUAYAO,
  RENDAO_BRANCH_HUAYAO,
  RENDAO_YEAR_HUAYAO,
} from './registries/huayao.registry.js';

/** Classical classifications only: no modern prediction or benefit probability. */
export function resolveRendaoHuayao(dayStem: number, dayBranch: number, yearStem?: number) {
  integer(dayStem, 0, 9);
  integer(dayBranch, 0, 11);
  if (yearStem !== undefined) integer(yearStem, 0, 9);
  return {
    sourceSection: 'jicheng.698.day_stem_and_branch_huayao',
    witness: 'Gujin_Tushu_Jicheng_Volume_478/page48',
    dayStem,
    dayBranch,
    yearStem: yearStem ?? null,
    yearStemStatus: yearStem === undefined ? 'missing_year_stem' : 'facsimile_transcription',
    yearStemStars:
      yearStem === undefined
        ? []
        : Object.entries(RENDAO_YEAR_HUAYAO).map(([role, stars]) => ({
            role,
            deity: at(stars, yearStem),
          })),
    dayStemStars: Object.entries(RENDAO_DAY_HUAYAO).map(([role, stars]) => ({
      role,
      deity: at(stars, dayStem),
    })),
    dayBranchStars: at(RENDAO_BRANCH_HUAYAO, dayBranch % 4),
    fuxingConvention: 'printed_table_includes_sishen_for_yin_wu_xu',
    pendingSections: ['pianlu_sparse_row', 'temple_attendant_table'],
  };
}
