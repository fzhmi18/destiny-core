import { all, any, eq, has, hasField, same } from '../predicate.js';
import type { Predicate } from '../predicate.js';

export interface BifaRule {
  readonly number: number;
  readonly ruleId: string;
  readonly clauseKey: `liuren:bifa.${string}`;
  readonly sourceSection: string;
  readonly when: Predicate;
}
/** Structural variants only. Interpretation of an omen is never a matched fact. */
const CONDITIONS: Readonly<Record<number, Predicate>> = {
  9: all(eq('dayUpperRel', 'generated_by'), any(eq('allGhost', true), eq('allChild', true))),
  11: all(eq('allGhost', true), eq('ghostsRescuedAtDayOrBranch', true)),
  12: all(
    any(eq('dayUpperRel', 'controlled_by'), eq('dayUpperRel', 'generates')),
    any(eq('branchControlsDayUpper', true), eq('earthControlsDayUpper', true)),
  ),
  13: all(eq('allGhost', true), eq('transmissionStrength', 'wang')),
  19: all(same('dayUpper', 'tai'), eq('dayUpperRel', 'controls'), same('dayUpper', 'shengqi')),
  20: all(same('dayUpper', 'tai'), same('dayUpper', 'siqi')),
  29: eq('transmissionsFeedDayDrainBranch', true),
  30: eq('transmissionsDrainDayFeedBranch', true),
  33: any(
    all(eq('firstStage', 'changsheng'), same('last', 'grave')),
    all(same('first', 'grave'), eq('lastStage', 'changsheng')),
  ),
  34: all(
    eq('firstRel', 'controlled_by'),
    eq('lastStage', 'changsheng'),
    eq('lastToFirst', 'controls'),
  ),
  43: eq('firstHarmsPresentNoble', true),
  46: all(eq('dayNoblemanInNight', true), eq('nightNoblemanInDay', true)),
  57: all(
    eq('dayUpperRel', 'generated_by'),
    eq('dayUpperVoid', true),
    any(
      all(
        eq('firstVoid', false),
        any(eq('firstRel', 'controlled_by'), eq('firstRel', 'generates')),
      ),
      all(eq('branchUpperVoid', false), eq('branchUpperRel', 'generates')),
    ),
  ),
  64: all(eq('branchUpperDayRel', 'controlled_by'), eq('dayUpperControlsBranch', true)),
  65: all(same('first', 'grave'), same('first', 'seasonGate')),
  66: all(same('first', 'branchGrave'), eq('firstRel', 'controls')),
  78: any(
    eq('mutualProsperity', true),
    all(eq('dayUpperStage', 'diwang'), eq('branchUpperStage', 'diwang')),
  ),
  82: all(eq('middleVoidOrFalls', true), eq('lastVoidOrFalls', true)),
  84: any(
    all(
      has('patterns', 'yanshang'),
      any(has('upperPair', 6), has('upperPair', 1), has('upperPair', 0)),
    ),
    all(
      has('patterns', 'quzhi'),
      any(has('upperPair', 0), has('upperPair', 4), has('upperPair', 9)),
    ),
    all(
      has('patterns', 'runxia'),
      any(has('upperPair', 3), has('upperPair', 7), has('upperPair', 6)),
    ),
    all(
      has('patterns', 'congge'),
      any(has('upperPair', 9), has('upperPair', 10), has('upperPair', 3)),
    ),
  ),

  1: any(
    all(same('firstEarth', 'dayAfter'), same('lastEarth', 'dayBefore')),
    all(same('firstEarth', 'branchAfter'), same('lastEarth', 'branchBefore')),
  ),
  2: any(
    all(same('dayUpper', 'xunTail'), same('branchUpper', 'xunHead')),
    all(same('dayUpper', 'xunHead'), same('branchUpper', 'xunTail')),
  ),
  3: any(
    same('dayUpper', 'oppositeNobleman'),
    same('lifeNatalUpper', 'oppositeNobleman'),
    same('lifeAnnualUpper', 'oppositeNobleman'),
  ),
  4: all(eq('dayGeneral', 'tiger'), eq('dayUpperRel', 'controlled_by')),
  5: all(eq('allYang', true), eq('uniqueActiveCount', 6)),
  6: all(eq('allYin', true), eq('uniqueActiveCount', 6)),
  7: same('dayUpper', 'dayLu'),
  8: same('branchUpper', 'dayLu'),
  10: all(has('patterns', 'zhuolun'), eq('firstVoid', true)),
  14: all(
    eq('allWealth', true),
    any(eq('transmissionStrength', 'wang'), eq('transmissionStrength', 'xiang')),
  ),
  15: all(eq('dayUpperRel', 'generates'), eq('dayUpperGeneratesGeneral', true)),
  16: all(eq('firstVoid', true), eq('firstFallsVoid', true)),
  17: has('patterns', 'jinru_kong'),
  18: has('patterns', 'ta_jiao_kong'),
  21: all(same('dayUpper', 'branchCombine'), same('branchUpper', 'dayCombine')),
  22: any(
    all(same('upperCombine', 'branchUpper'), same('dayCombine', 'dayBranch')),
    all(same('dayUpper', 'dayCombine'), same('branchUpper', 'branchCombine')),
  ),
  23: all(same('first', 'branchUpper'), same('last', 'dayUpper')),
  24: all(same('first', 'dayUpper'), same('last', 'branchUpper')),
  25: all(eq('dayElement', 'metal'), hasField('active', 'dingma')),
  26: all(eq('dayElement', 'water'), hasField('active', 'dingma')),
  27: all(eq('firstRel', 'controls'), eq('lastRel', 'controlled_by')),
  28: all(eq('firstRel', 'controlled_by'), eq('lastRel', 'controls')),
  31: any(
    all(
      eq('firstToMiddle', 'generates'),
      eq('middleToLast', 'generates'),
      eq('lastRel', 'generated_by'),
    ),
    all(
      eq('lastToMiddle', 'generates'),
      eq('middleToFirst', 'generates'),
      eq('firstRel', 'generated_by'),
    ),
  ),
  32: any(
    all(
      eq('firstToMiddle', 'controls'),
      eq('middleToLast', 'controls'),
      eq('lastRel', 'controlled_by'),
    ),
    all(
      eq('lastToMiddle', 'controls'),
      eq('middleToFirst', 'controls'),
      eq('firstRel', 'controlled_by'),
    ),
  ),
  35: all(eq('dayUpperRel', 'generates'), eq('branchUpperRel', 'generates')),
  36: all(eq('dayUpperStage', 'muyu'), eq('branchUpperStage', 'muyu')),
  37: eq('lastToFirst', 'generates'),
  38: has('patterns', 'bikou'),
  39: same('warriorBranch', 'monthGeneral'),
  40: all(has('activeGenerals', 'empress'), has('activeGenerals', 'six_harmony')),
  41: any(
    all(same('dayUpper', 'dayLu'), same('branchUpper', 'yima')),
    all(same('branchUpper', 'dayLu'), same('dayUpper', 'yima')),
  ),
  42: any(
    hasField('trans', 'xunQi'),
    all(has('transHidden', 1), has('transHidden', 2), has('transHidden', 3)),
  ),
  44: eq('transAllNoble', true),
  45: any(same('dayNoblemanUpper', 'nightNobleman'), same('nightNoblemanUpper', 'dayNobleman')),
  47: all(any(eq('noblemanEarth', 4), eq('noblemanEarth', 10)), same('dayUpper', 'nobleman')),
  48: all(eq('dayGeneral', 'nobleman'), eq('dayUpperRel', 'controlled_by')),
  49: all(eq('dayNoblemanUnderAttack', true), eq('nightNoblemanUnderAttack', true)),
  50: all(eq('dayNoblemanVoid', true), eq('nightNoblemanVoid', true)),
  51: all(eq('heavenAtHai', 10), eq('first', 10)),
  52: eq('heavenAtYin', 4),
  53: all(eq('graveGeneral', 'snake'), eq('graveEarth', 5)),
  54: all(eq('method', 'maoxing'), eq('subtype', 'hushi'), has('transGenerals', 'tiger')),
  55: has('patterns', 'luowang'),
  56: all(same('dayUpper', 'grave'), same('lifeNatal', 'grave')),
  58: eq('firstDayBreak', true),
  59: same('dayUpper', 'dayHuagai'),
  60: same('branchUpper', 'monthGeneral'),
  61: all(same('dayUpper', 'grave'), eq('dayGeneral', 'tiger')),
  62: all(same('branchUpper', 'branchGrave'), eq('branchGeneral', 'tiger')),
  63: all(eq('dayUpperRel', 'controlled_by'), eq('branchUpperRel', 'controlled_by')),
  67: eq('tigerControlsDay', true),
  68: eq('doctorPresent', true),
  69: eq('tigerHiddenGhost', true),
  70: any(eq('branchUpperDayRel', 'controlled_by'), eq('branchUpper2DayRel', 'controlled_by')),
  71: all(same('branchUpper', 'bingfu'), eq('branchUpperRel', 'controlled_by')),
  72: all(hasField('active', 'sangmen'), hasField('active', 'diaoke')),
  73: all(eq('firstAttackedBelow', true), eq('firstAttackedAbove', true)),
  74: all(eq('dayUpperVoid', true), eq('branchUpperVoid', true)),
  75: same('upperPunishment', 'branchUpper'),
  76: same('upperHarm', 'branchUpper'),
  77: all(eq('dayUpperRel', 'generated_by'), eq('branchUpperRel', 'generated_by')),
  79: all(eq('dayUpperStage', 'jue'), eq('branchUpperStage', 'jue')),
  80: all(eq('dayUpperStage', 'si'), eq('branchUpperStage', 'si')),
  81: any(same('middle', 'firstGrave'), same('last', 'firstGrave'), same('last', 'middleGrave')),
  83: all(
    any(
      has('patterns', 'quzhi'),
      has('patterns', 'yanshang'),
      has('patterns', 'congge'),
      has('patterns', 'runxia'),
    ),
    eq('combinationSixHarmony', true),
  ),
  85: all(eq('firstAttackedBelow', true), eq('firstGeneralAttacks', true)),
  86: eq('firstInternalWar', true),
  87: all(same('dayEarth', 'grave'), same('branchEarth', 'branchGrave')),
  88: all(same('dayUpper', 'grave'), same('branchUpper', 'branchGrave')),
  89: all(eq('method', 'fuyin'), any(hasField('active', 'dingma'), hasField('active', 'yima'))),
  90: all(eq('method', 'fanyin'), eq('firstVoid', true), eq('middleVoid', true)),
  91: all(eq('dayGeneral', 'tiger'), eq('dayUpperRel', 'controlled_by')),
  92: all(eq('dayGeneral', 'dragon'), same('dayUpper', 'shengqi')),
  93: eq('context.transmissionSelectionDisputed', true),
  94: all(
    any(eq('context.objective', 'seek'), eq('context.objective', 'avoid')),
    any(eq('firstVoid', true), eq('middleVoid', true), eq('lastVoid', true)),
  ),
  95: eq('context.apparentHexagramControlsSubject', true),
  97: all(eq('context.transmissionRelevant', false), hasField('active', 'context.categoryBranch')),
  98: eq('context.unsolicitedCategoryObserved', true),
  99: all(eq('context.repeatedQuestion', true), eq('context.auspiciousSignsObserved', true)),
  100: all(eq('context.disasterAlreadyOccurred', true), eq('context.ominousSignsObserved', true)),
  96: any(eq('firstVoid', true), eq('middleVoid', true), eq('lastVoid', true)),
};
export const BIFA_REGISTRY: readonly BifaRule[] = Array.from({ length: 100 }, (_, i) => ({
  number: i + 1,
  ruleId: `liuren.bifa.${String(i + 1).padStart(3, '0')}`,
  clauseKey: `liuren:bifa.${String(i + 1).padStart(3, '0')}`,
  sourceSection: `daquan.${i < 50 ? 11 : 12}.bifa.${i + 1}`,
  when: CONDITIONS[i + 1] as Predicate,
}));
