import type { EarthlyBranchCode, HeavenlyStemCode } from '../../../primitives/index.js';
import type { ClauseKey, RuleRef } from '../../../types/index.js';

export type TiaohouUrgency = 'extreme' | 'high' | 'moderate' | 'mild';

export interface QiongtongBranchCondition {
  readonly branchTag: string;
  readonly whenExposedAll?: readonly HeavenlyStemCode[];
  readonly whenExposedAny?: readonly HeavenlyStemCode[];
  readonly whenHiddenAny?: readonly HeavenlyStemCode[];
  readonly whenAbsentAll?: readonly HeavenlyStemCode[];
  readonly meritDelta: number;
}

export interface QiongtongGridEntry {
  readonly gridKey: `${HeavenlyStemCode}_${EarthlyBranchCode}`;
  readonly dayStem: HeavenlyStemCode;
  readonly monthBranch: EarthlyBranchCode;
  readonly urgency: TiaohouUrgency;
  readonly primaryStems: readonly HeavenlyStemCode[];
  readonly secondaryStems: readonly HeavenlyStemCode[];
  readonly tabooStems: readonly HeavenlyStemCode[];
  readonly conditions: readonly QiongtongBranchCondition[];
  readonly ruleRef: RuleRef;
  readonly clauseKey: ClauseKey;
}

export function makeQtEntry(
  dayStem: HeavenlyStemCode,
  monthBranch: EarthlyBranchCode,
  urgency: TiaohouUrgency,
  primaryStems: readonly HeavenlyStemCode[],
  secondaryStems: readonly HeavenlyStemCode[],
  tabooStems: readonly HeavenlyStemCode[],
): QiongtongGridEntry {
  const gridKey = `${dayStem}_${monthBranch}` as const;
  return {
    gridKey,
    dayStem,
    monthBranch,
    urgency,
    primaryStems,
    secondaryStems,
    tabooStems,
    conditions: [
      { branchTag: 'both_primary_exposed', whenExposedAll: primaryStems, meritDelta: 30 },
      { branchTag: 'any_primary_exposed', whenExposedAny: primaryStems, meritDelta: 18 },
      { branchTag: 'secondary_exposed', whenExposedAny: secondaryStems, meritDelta: 10 },
      { branchTag: 'primary_hidden_only', whenHiddenAny: primaryStems, meritDelta: 6 },
      {
        branchTag: 'missing_all_tuning',
        whenAbsentAll: [...primaryStems, ...secondaryStems],
        meritDelta: -22,
      },
      ...(tabooStems.length > 0
        ? [{ branchTag: 'taboo_exposed_downgrade', whenExposedAny: tabooStems, meritDelta: -14 }]
        : []),
    ],
    ruleRef: {
      ruleId: `bazi.qiongtong.${gridKey}.v1`,
      canonSourceId: 'qiongtong_baojian',
      sectionCode: gridKey,
      schoolTag: 'qiongtong_tiaohou',
    },
    clauseKey: `bazi:qiongtong.${gridKey}`,
  };
}

export const QIONGTONG_WOOD_FIRE_48: readonly QiongtongGridEntry[] = [
  // Jia Wood (12 months)
  makeQtEntry('jia', 'yin', 'high', ['bing', 'gui'], ['wu', 'geng'], ['ren', 'ji']),
  makeQtEntry('jia', 'mao', 'moderate', ['geng', 'ding'], ['bing', 'wu'], ['yi', 'gui']),
  makeQtEntry('jia', 'chen', 'moderate', ['geng', 'ding'], ['ren'], ['wu']),
  makeQtEntry('jia', 'si', 'high', ['gui'], ['ding', 'geng'], ['bing']),
  makeQtEntry('jia', 'wu', 'extreme', ['gui'], ['ding', 'geng'], ['bing', 'wu']),
  makeQtEntry('jia', 'wei', 'high', ['gui', 'geng'], ['ding'], ['wu']),
  makeQtEntry('jia', 'shen', 'moderate', ['geng', 'ding'], ['ren'], ['gui']),
  makeQtEntry('jia', 'you', 'moderate', ['ding', 'geng'], ['bing'], ['gui', 'ren']),
  makeQtEntry('jia', 'xu', 'high', ['jia', 'geng'], ['ding', 'gui'], ['wu']),
  makeQtEntry('jia', 'hai', 'high', ['geng', 'ding'], ['bing', 'wu'], ['ren', 'gui']),
  makeQtEntry('jia', 'zi', 'extreme', ['ding', 'geng'], ['bing', 'wu'], ['gui', 'ren']),
  makeQtEntry('jia', 'chou', 'extreme', ['ding', 'geng'], ['bing'], ['gui', 'ji']),

  // Yi Wood (12 months)
  makeQtEntry('yi', 'yin', 'high', ['bing'], ['gui'], ['geng']),
  makeQtEntry('yi', 'mao', 'mild', ['bing', 'gui'], ['jia'], ['geng', 'xin']),
  makeQtEntry('yi', 'chen', 'moderate', ['gui', 'bing'], ['wu'], ['geng']),
  makeQtEntry('yi', 'si', 'high', ['gui'], ['bing'], ['ding', 'wu']),
  makeQtEntry('yi', 'wu', 'extreme', ['gui'], ['bing'], ['wu', 'ding']),
  makeQtEntry('yi', 'wei', 'high', ['gui'], ['bing', 'jia'], ['wu']),
  makeQtEntry('yi', 'shen', 'moderate', ['bing', 'ji'], ['gui'], ['geng']),
  makeQtEntry('yi', 'you', 'moderate', ['gui', 'bing'], ['ding', 'jia'], ['xin']),
  makeQtEntry('yi', 'xu', 'high', ['gui'], ['xin', 'jia'], ['wu']),
  makeQtEntry('yi', 'hai', 'high', ['bing'], ['wu'], ['ren', 'gui']),
  makeQtEntry('yi', 'zi', 'extreme', ['bing'], ['wu'], ['gui', 'ren']),
  makeQtEntry('yi', 'chou', 'extreme', ['bing'], ['wu', 'jia'], ['gui', 'xin']),

  // Bing Fire (12 months)
  makeQtEntry('bing', 'yin', 'moderate', ['ren'], ['geng'], ['ji', 'ding']),
  makeQtEntry('bing', 'mao', 'mild', ['ren'], ['ji', 'wu'], ['ding', 'gui']),
  makeQtEntry('bing', 'chen', 'moderate', ['ren', 'jia'], ['geng'], ['wu', 'ji']),
  makeQtEntry('bing', 'si', 'high', ['ren'], ['geng', 'gui'], ['wu', 'ding']),
  makeQtEntry('bing', 'wu', 'extreme', ['ren', 'geng'], ['gui'], ['wu', 'ji']),
  makeQtEntry('bing', 'wei', 'high', ['ren', 'geng'], ['jia'], ['wu', 'ji']),
  makeQtEntry('bing', 'shen', 'moderate', ['ren'], ['wu', 'jia'], ['gui']),
  makeQtEntry('bing', 'you', 'moderate', ['ren'], ['gui', 'jia'], ['xin', 'ji']),
  makeQtEntry('bing', 'xu', 'high', ['jia', 'ren'], ['geng'], ['wu', 'ji']),
  makeQtEntry('bing', 'hai', 'high', ['jia', 'wu'], ['geng', 'bing'], ['gui']),
  makeQtEntry('bing', 'zi', 'extreme', ['ren', 'wu'], ['jia', 'bing'], ['gui', 'ji']),
  makeQtEntry('bing', 'chou', 'extreme', ['ren', 'jia'], ['bing'], ['ji', 'gui']),

  // Ding Fire (12 months)
  makeQtEntry('ding', 'yin', 'moderate', ['jia', 'geng'], ['bing'], ['gui']),
  makeQtEntry('ding', 'mao', 'mild', ['geng', 'jia'], [], ['yi', 'gui']),
  makeQtEntry('ding', 'chen', 'moderate', ['jia', 'geng'], [], ['wu', 'gui']),
  makeQtEntry('ding', 'si', 'moderate', ['jia', 'geng'], ['ren'], ['bing']),
  makeQtEntry('ding', 'wu', 'extreme', ['ren', 'geng'], ['gui', 'jia'], ['bing']),
  makeQtEntry('ding', 'wei', 'high', ['jia', 'ren'], ['geng'], ['wu']),
  makeQtEntry('ding', 'shen', 'moderate', ['jia', 'geng'], ['bing'], ['gui']),
  makeQtEntry('ding', 'you', 'moderate', ['jia', 'geng'], ['bing'], ['gui']),
  makeQtEntry('ding', 'xu', 'high', ['jia', 'geng'], ['wu'], ['gui']),
  makeQtEntry('ding', 'hai', 'high', ['jia', 'geng'], ['bing'], ['gui']),
  makeQtEntry('ding', 'zi', 'extreme', ['jia', 'geng'], ['bing'], ['gui']),
  makeQtEntry('ding', 'chou', 'extreme', ['jia', 'geng'], ['bing'], ['gui', 'ji']),
];
