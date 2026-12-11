import { all, any, eq, has, hasField, same, setIs } from '../predicate.js';
import type { Predicate } from '../predicate.js';

export interface LiurenPatternRule {
  readonly code: string;
  readonly when: Predicate;
  readonly section: string;
}
const rule = (code: string, when: Predicate, section = code): LiurenPatternRule => ({
  code,
  when,
  section,
});
export const LIUREN_PATTERN_REGISTRY: readonly LiurenPatternRule[] = [
  rule(
    'dichuan_sheng',
    all(eq('firstToMiddle', 'generates'), eq('middleToLast', 'generates')),
    'bifa31',
  ),
  rule(
    'dichuan_ke',
    all(eq('firstToMiddle', 'controls'), eq('middleToLast', 'controls')),
    'bifa32',
  ),
  rule(
    'lianzhu',
    any(all(eq('firstStep', 1), eq('lastStep', 1)), all(eq('firstStep', 11), eq('lastStep', 11))),
  ),
  rule('jinru', all(eq('firstStep', 1), eq('lastStep', 1))),
  rule('tuiru', all(eq('firstStep', 11), eq('lastStep', 11))),
  rule(
    'jianchuan',
    any(all(eq('firstStep', 2), eq('lastStep', 2)), all(eq('firstStep', 10), eq('lastStep', 10))),
  ),
  rule('zhuyin', all(has('trans', 10), eq('offset', 5)), 'daquan8.zhuyin'),
  rule(
    'zhuolun',
    all(
      eq('first', 3),
      any(eq('firstEarth', 8), eq('firstEarth', 9), all(eq('day', 7), eq('firstEarth', 10))),
    ),
    'daquan8.zhuolun',
  ),
  rule('quzhi', setIs('trans', [11, 3, 7])),
  rule('yanshang', setIs('trans', [2, 6, 10])),
  rule('congge', setIs('trans', [5, 9, 1])),
  rule('runxia', setIs('trans', [8, 0, 4])),
  rule('jiase', all(eq('allJi', true), eq('transAllDistinct', true))),
  rule('xuantai', eq('allMeng', true)),
  rule(
    'sanjiao',
    all(
      eq('allZhong', true),
      eq('dayBranchCardinal', true),
      eq('branchUpperCardinal', true),
      any(has('transGenerals', 'moon'), has('transGenerals', 'six_harmony')),
    ),
  ),
  rule(
    'youzi',
    all(
      eq('allJi', true),
      any(hasField('trans', 'dingma'), hasField('trans', 'tianma'), hasField('trans', 'yima')),
    ),
  ),
  rule(
    'sanguang',
    all(
      has('goodStrengths', 'day'),
      has('goodStrengths', 'branch'),
      has('goodStrengths', 'first'),
      eq('firstGood', true),
      eq('dayGood', true),
      eq('branchGood', true),
    ),
    'daquan7.sanguang',
  ),
  rule(
    'longde',
    all(same('first', 'taisui'), hasField('trans', 'monthGeneral'), eq('firstGeneral', 'nobleman')),
    'daquan7.longde',
  ),
  rule('lide', any(eq('noblemanEarth', 3), eq('noblemanEarth', 9)), 'daquan10.lide'),
  rule('wuyi', eq('method', 'fanyin'), 'daquan7.fanyin'),
  rule('due', any(eq('lowerThieves', 3), eq('upperAttacks', 3))),
  rule('wulu', eq('upperAttacks', 4)),
  rule('juesi', eq('lowerThieves', 4)),
  rule('bikou', same('first', 'xunTail'), 'bifa38'),
  rule('luowang', all(same('dayUpper', 'dayAfter'), same('branchUpper', 'branchAfter')), 'bifa55'),
  rule('tianwang', same('dayUpper', 'grave'), 'bifa56'),
  rule(
    'huanhuan',
    all(
      hasField('lessonUppers', 'first'),
      hasField('lessonUppers', 'middle'),
      hasField('lessonUppers', 'last'),
    ),
    'bifa2',
  ),
  rule('xuangai', all(eq('first', 6), setIs('trans', [6, 3, 0])), 'daquan8.xuangai'),
  rule('sangui', hasField('trans', 'xunQi'), 'daquan7.sanqi'),
  rule('liuyi', hasField('trans', 'xunHead'), 'daquan7.liuyi'),
  rule(
    'gui_mu',
    all(
      eq('firstRel', 'controlled_by'),
      same('first', 'grave'),
      any(same('first', 'dayUpper'), same('first', 'branchUpper')),
    ),
    'bifa61',
  ),
  rule('jinru_kong', all(eq('firstStep', 1), eq('lastStep', 1), eq('firstVoid', true)), 'bifa17'),
  rule(
    'ta_jiao_kong',
    all(eq('firstStep', 11), eq('lastStep', 11), eq('firstVoid', true)),
    'bifa18',
  ),
  rule('liuyang', eq('allYang', true), 'bifa5'),
  rule('liuyin', eq('allYin', true), 'bifa6'),
  rule('quangui', eq('transAllNoble', true), 'bifa44'),
  rule(
    'zhanguan',
    all(
      any(same('first', 'dayUpper'), same('first', 'branchUpper')),
      any(eq('first', 4), eq('first', 10)),
    ),
    'daquan9.zhanguan',
  ),
];
