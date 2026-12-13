import { z } from 'zod';
export const profileSchema = z
  .object({
    profileId: z.string().min(1).describe('Profile identifier, e.g. orthodox_ziping_quanshu_v1'),
    profileVersion: z.string().describe('Profile version, e.g. 1.0.0'),
    time: z
      .object({
        useTrueSolarTime: z
          .boolean()
          .describe('time.useTrueSolarTime; frozen v1.0.0 configuration'),
        ziHourSplitMode: z
          .enum(['split_early_late_23', 'roll_day_at_23', 'roll_day_at_00'])
          .describe('time.ziHourSplitMode; frozen v1.0.0 configuration'),
        yearPillarBoundary: z
          .enum(['lichun_exact', 'lunar_new_year'])
          .describe('time.yearPillarBoundary; frozen v1.0.0 configuration'),
        boundaryWindowMinutes: z
          .number()
          .finite()
          .describe('time.boundaryWindowMinutes; frozen v1.0.0 configuration'),
      })
      .strict()
      .describe('time school configuration'),
    primitives: z
      .object({
        cangganTable: z
          .enum(['yuanhai_standard', 'sanming_extended', 'mangpai_simplified'])
          .describe('primitives.cangganTable; frozen v1.0.0 configuration'),
        changshengYinRule: z
          .enum(['reverse_yin', 'same_as_yang'])
          .describe('primitives.changshengYinRule; frozen v1.0.0 configuration'),
        earthWaterCoPalace: z
          .enum(['fire_earth_co_palace', 'water_earth_co_palace'])
          .describe('primitives.earthWaterCoPalace; frozen v1.0.0 configuration'),
        guirenTable: z
          .enum(['jia_wu_geng_niu_yang', 'jia_yang_wu_geng_niu'])
          .describe('primitives.guirenTable; frozen v1.0.0 configuration'),
      })
      .strict()
      .describe('primitives school configuration'),
    bazi: z
      .object({
        school: z
          .enum(['ziping_pattern', 'qiongtong_tiaohou', 'ditiansui_balance', 'blind_zuogong'])
          .describe('bazi.school; frozen v1.0.0 configuration'),
        hourPillarUseTrueSolar: z
          .boolean()
          .describe('bazi.hourPillarUseTrueSolar; frozen v1.0.0 configuration'),
        dayunRoundingMode: z
          .enum(['three_days_one_year_exact_minutes', 'traditional_day_round'])
          .describe('bazi.dayunRoundingMode; frozen v1.0.0 configuration'),
        hemispherePolicy: z
          .enum(['preserve_equatorial_month', 'invert_southern_month'])
          .optional()
          .describe('bazi.hemispherePolicy; frozen v1.0.0 configuration'),
        silingSchool: z
          .enum(['yuanhai', 'sanming'])
          .optional()
          .describe('bazi.silingSchool; frozen v1.0.0 configuration'),
        dayunStemWeight: z
          .number()
          .finite()
          .optional()
          .describe('bazi.dayunStemWeight; frozen v1.0.0 configuration'),
      })
      .strict()
      .describe('bazi school configuration'),
    ziwei: z
      .object({
        sihuaSchool: z
          .enum(['quanshu_orthodox', 'zhongzhou_flying', 'qintian_self_transform', 'beipai'])
          .describe('ziwei.sihuaSchool; frozen v1.0.0 configuration'),
        leapMonthPolicy: z
          .enum(['split_15th', 'as_current_month', 'as_next_month'])
          .describe('ziwei.leapMonthPolicy; frozen v1.0.0 configuration'),
        earthSkyHorsePolicy: z
          .enum(['month_branch', 'year_branch'])
          .describe('ziwei.earthSkyHorsePolicy; frozen v1.0.0 configuration'),
      })
      .strict()
      .describe('ziwei school configuration'),
    astrology: z
      .object({
        zodiacMode: z
          .enum(['tropical', 'sidereal_lahiri', 'sidereal_fagan_bradley'])
          .describe('astrology.zodiacMode; frozen v1.0.0 configuration'),
        houseSystem: z
          .enum([
            'placidus',
            'whole_sign',
            'koch',
            'alcabitius',
            'regiomontanus',
            'porphyry',
            'equal',
          ])
          .describe('astrology.houseSystem; frozen v1.0.0 configuration'),
        dignityTable: z
          .enum(['ptolemy_essential', 'dorothean_triplicity_lilly'])
          .describe('astrology.dignityTable; frozen v1.0.0 configuration'),
        primaryDirectionKey: z
          .enum(['naibod', 'ptolemy_one_degree', 'solar_arc'])
          .describe('astrology.primaryDirectionKey; frozen v1.0.0 configuration'),
      })
      .strict()
      .describe('astrology school configuration'),
    qimen: z
      .object({
        juMethod: z
          .enum(['zhirun', 'chaibu', 'maoshan', 'yinpan'])
          .describe('qimen.juMethod; frozen v1.0.0 configuration'),
        panStyle: z
          .enum(['zhuanpan_jiugong', 'feipan'])
          .describe('qimen.panStyle; frozen v1.0.0 configuration'),
      })
      .strict()
      .describe('qimen school configuration'),
    fengshui: z
      .object({
        xuankongReplacementStarEnabled: z
          .boolean()
          .describe('fengshui.xuankongReplacementStarEnabled; frozen v1.0.0 configuration'),
        mountainWaterEnvironmentProvided: z
          .boolean()
          .describe('fengshui.mountainWaterEnvironmentProvided; frozen v1.0.0 configuration'),
      })
      .strict()
      .describe('fengshui school configuration'),
    plugins: z
      .record(z.string(), z.record(z.string(), z.unknown()))
      .optional()
      .describe('Plugin-specific profile options'),
  })
  .strict();
