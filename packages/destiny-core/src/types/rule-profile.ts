export type ZiHourSplitMode = 'split_early_late_23' | 'roll_day_at_23' | 'roll_day_at_00';

export type YearPillarBoundary = 'lichun_exact' | 'lunar_new_year';

export type CangganTableSchool = 'yuanhai_standard' | 'sanming_extended' | 'mangpai_simplified';

export type ChangshengYinRule = 'reverse_yin' | 'same_as_yang';
export type CoPalaceRule = 'fire_earth_co_palace' | 'water_earth_co_palace';
export type GuirenTableSchool = 'jia_wu_geng_niu_yang' | 'jia_yang_wu_geng_niu';

export type HemisphereMonthPolicy = 'preserve_equatorial_month' | 'invert_southern_month';
export type SilingTableSchool = 'yuanhai' | 'sanming';

/** Explicit configuration contract for all historical school divergences across L0-L2 */
export interface RuleProfile {
  readonly profileId: string;
  readonly profileVersion: string;
  readonly time: {
    readonly useTrueSolarTime: boolean;
    readonly ziHourSplitMode: ZiHourSplitMode;
    readonly yearPillarBoundary: YearPillarBoundary;
    readonly boundaryWindowMinutes: number;
  };
  readonly primitives: {
    readonly cangganTable: CangganTableSchool;
    readonly changshengYinRule: ChangshengYinRule;
    readonly earthWaterCoPalace: CoPalaceRule;
    readonly guirenTable: GuirenTableSchool;
  };
  readonly bazi: {
    readonly school: 'ziping_pattern' | 'qiongtong_tiaohou' | 'ditiansui_balance' | 'blind_zuogong';
    readonly hourPillarUseTrueSolar: boolean;
    readonly dayunRoundingMode: 'three_days_one_year_exact_minutes' | 'traditional_day_round';
    readonly hemispherePolicy?: HemisphereMonthPolicy;
    readonly silingSchool?: SilingTableSchool;
    readonly dayunStemWeight?: number;
  };
  readonly ziwei: {
    readonly sihuaSchool:
      'quanshu_orthodox' | 'zhongzhou_flying' | 'qintian_self_transform' | 'beipai';
    readonly leapMonthPolicy: 'split_15th' | 'as_current_month' | 'as_next_month';
    readonly earthSkyHorsePolicy: 'month_branch' | 'year_branch';
  };
  readonly astrology: {
    readonly zodiacMode: 'tropical' | 'sidereal_lahiri' | 'sidereal_fagan_bradley';
    readonly houseSystem:
      'placidus' | 'whole_sign' | 'koch' | 'alcabitius' | 'regiomontanus' | 'porphyry' | 'equal';
    readonly dignityTable: 'ptolemy_essential' | 'dorothean_triplicity_lilly';
    readonly primaryDirectionKey: 'naibod' | 'ptolemy_one_degree' | 'solar_arc';
  };
  readonly qimen: {
    readonly juMethod: 'zhirun' | 'chaibu' | 'maoshan' | 'yinpan';
    readonly panStyle: 'zhuanpan_jiugong' | 'feipan';
  };
  readonly fengshui: {
    readonly xuankongReplacementStarEnabled: boolean;
    readonly mountainWaterEnvironmentProvided: boolean;
  };
  readonly plugins?: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
}

/** Orthodox default profile preset with explicit school flags */
export const DEFAULT_ORTHODOX_PROFILE: RuleProfile = {
  profileId: 'orthodox_ziping_quanshu_v1',
  profileVersion: '1.0.0',
  time: {
    useTrueSolarTime: true,
    ziHourSplitMode: 'split_early_late_23',
    yearPillarBoundary: 'lichun_exact',
    boundaryWindowMinutes: 15,
  },
  primitives: {
    cangganTable: 'yuanhai_standard',
    changshengYinRule: 'reverse_yin',
    earthWaterCoPalace: 'fire_earth_co_palace',
    guirenTable: 'jia_wu_geng_niu_yang',
  },
  bazi: {
    school: 'ziping_pattern',
    hourPillarUseTrueSolar: true,
    dayunRoundingMode: 'three_days_one_year_exact_minutes',
  },
  ziwei: {
    sihuaSchool: 'quanshu_orthodox',
    leapMonthPolicy: 'split_15th',
    earthSkyHorsePolicy: 'month_branch',
  },
  astrology: {
    zodiacMode: 'tropical',
    houseSystem: 'placidus',
    dignityTable: 'ptolemy_essential',
    primaryDirectionKey: 'naibod',
  },
  qimen: {
    juMethod: 'chaibu',
    panStyle: 'zhuanpan_jiugong',
  },
  fengshui: {
    xuankongReplacementStarEnabled: true,
    mountainWaterEnvironmentProvided: false,
  },
};
