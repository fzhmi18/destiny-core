import { DestinyValidationError } from '../../types/errors.js';
export const ZIWEI_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export type ZiweiStem = (typeof ZIWEI_STEMS)[number];
export type SihuaTuple = readonly [string, string, string, string];
export type SihuaTable = Readonly<Record<ZiweiStem, SihuaTuple>>;
/** Explicit editions, in Lu/Quan/Ke/Ji order; never inferred from school name. */
export const QUANSHU_SIHUA: SihuaTable = {
  甲: ['廉贞', '破军', '武曲', '太阳'],
  乙: ['天机', '天梁', '紫微', '太阴'],
  丙: ['天同', '天机', '文昌', '廉贞'],
  丁: ['太阴', '天同', '天机', '巨门'],
  戊: ['贪狼', '太阴', '右弼', '天机'],
  己: ['武曲', '贪狼', '天梁', '文曲'],
  庚: ['太阳', '武曲', '太阴', '天同'],
  辛: ['巨门', '太阳', '文曲', '文昌'],
  壬: ['天梁', '紫微', '天府', '武曲'],
  癸: ['破军', '巨门', '太阴', '贪狼'],
};
export const ZHONGZHOU_SIHUA: SihuaTable = {
  ...QUANSHU_SIHUA,
  戊: ['贪狼', '太阴', '太阳', '天机'],
  庚: ['太阳', '武曲', '天府', '天同'],
};
export const QINTIAN_SIHUA: SihuaTable = {
  ...QUANSHU_SIHUA,
  壬: ['天梁', '紫微', '左辅', '武曲'],
};
export interface ZiweiRuleProfile {
  readonly school: 'sanhe' | 'feixing' | 'zhongzhou';
  readonly sihuaTable: SihuaTable;
  readonly sihuaSource: string;
  readonly leapMonthPolicy: 'split_15th' | 'as_current_month' | 'as_next_month';
  readonly lateZiPolicy: 'current_day' | 'next_day';
  readonly annualBoundary: 'lunar_new_year' | 'lichun';
  readonly monthlyMethod: 'doujun' | 'taisui';
  readonly borrowedStarFactor: number;
}
export const DEFAULT_ZIWEI_PROFILE: ZiweiRuleProfile = {
  school: 'sanhe',
  sihuaTable: QUANSHU_SIHUA,
  sihuaSource: 'Ziwei Doushu Quanshu, vol.2, Wikisource edition',
  leapMonthPolicy: 'split_15th',
  lateZiPolicy: 'current_day',
  annualBoundary: 'lunar_new_year',
  monthlyMethod: 'doujun',
  borrowedStarFactor: 0.5,
};
export type ZiweiSchoolPreset = 'sanhe' | 'zhongzhou' | 'qintian' | 'feixing';
/** Creates a ZiweiRuleProfile with the matching school and explicit Sihua edition. */
export function createZiweiProfile(
  preset: ZiweiSchoolPreset,
  overrides: Partial<ZiweiRuleProfile> = {},
): ZiweiRuleProfile {
  const base: ZiweiRuleProfile =
    preset === 'zhongzhou'
      ? {
          ...DEFAULT_ZIWEI_PROFILE,
          school: 'zhongzhou',
          sihuaTable: ZHONGZHOU_SIHUA,
          sihuaSource: 'Zhongzhou school sihua edition (Wu-Sun, Geng-Tianfu)',
        }
      : preset === 'qintian'
        ? {
            ...DEFAULT_ZIWEI_PROFILE,
            school: 'feixing',
            sihuaTable: QINTIAN_SIHUA,
            sihuaSource: 'Qintian sihua edition (Ren-Zuofu)',
          }
        : preset === 'feixing'
          ? {
              ...DEFAULT_ZIWEI_PROFILE,
              school: 'feixing',
            }
          : DEFAULT_ZIWEI_PROFILE;
  const profile = { ...base, ...overrides };
  validateZiweiProfile(profile);
  return profile;
}
export function validateZiweiProfile(profile: ZiweiRuleProfile): void {
  if (
    !Number.isFinite(profile.borrowedStarFactor) ||
    profile.borrowedStarFactor < 0 ||
    profile.borrowedStarFactor > 1
  )
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'Borrowing factor must be in [0,1].');
  for (const stem of ZIWEI_STEMS) {
    const row = profile.sihuaTable[stem];
    if (!row || row.length !== 4 || row.some((star) => !star))
      throw new DestinyValidationError('ERR_INVALID_ARGUMENT', `Incomplete sihua row: ${stem}`);
  }
}
