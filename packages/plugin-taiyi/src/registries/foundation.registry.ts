/** Public-domain Jinjing Siku v1–3 / Tongzong v2; facts transcribed independently. */
export const TAIYI_PALACE_RING = [8, 3, 4, 9, 2, 7, 6, 1] as const;
export const TAIYI_YANG_TRAVEL = [1, 2, 3, 4, 6, 7, 8, 9] as const;
export const TAIYI_YIN_TRAVEL = [9, 8, 7, 6, 4, 3, 2, 1] as const;
export const WENCHANG_YANG = [
  11, 12, 13, 14, 14, 15, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10,
] as const;
export const WENCHANG_YIN = [3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0, 1, 2, 2] as const;
export const BRANCH_RING = [0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15] as const;
export const TAIYI_DEITY_CODES = [
  'dizhu',
  'yangde',
  'hede',
  'lvshen',
  'gaocong',
  'taiyang',
  'taijiong',
  'dashen',
  'dawei',
  'tiandao',
  'dawu',
  'wude',
  'taicu',
  'yinzhu',
  'yinde',
  'dayi',
] as const;
export const TAIYI_DOORS = [
  'xiu',
  'sheng',
  'shang',
  'du',
  'jing',
  'si',
  'jing_fright',
  'kai',
] as const;
export const HOURLY_DUTY_DOORS = {
  yang: ['kai', 'sheng', 'jing_fright', 'xiu'],
  yin: ['du', 'si', 'shang', 'jing'],
} as const;
export const TAIYI_EPOCH_REGISTRY = {
  tongzong_baojian: {
    ceYearOffset: 10153917,
    source: 'Tongzong tradition: CE 1624 accumulated 10155541; anchor offset = 10155541 - 1624',
    status: 'transcription_reference',
  },
  jinjing_shijing: {
    ceYearOffset: 10153917,
    source:
      'Requested 10153917 offset; differs from Siku v1 CE 724 accumulated 1937281 (offset 1936557)',
    status: 'requested_variant_pending_collation',
  },
} as const;
/** Explicit modern calibration of the Jinjing Jia-Shen example's cycle.
 * It does not resolve the ancient lunar day-eight/day-nine disagreement.
 */
export const TAIYI_DAY_ANCHOR = {
  anchorCivilDate: '2000-01-07',
  civilJdn: 2451551,
  accumulatedDay: 708047281,
  source: 'jinjing.1.daily_example:707501061; selected JDN1905331; modern cycle calibration',
  calibration: 'explicit_modern_calibration' as const,
};
export const TAIYI_PENDING = [
  'ancient_hour_door_shishi_calibration',
  'rendao_dignity_and_huayao_full_tables',
  'tixie_full_printed_example_semantic_collation',
  'rendao_internally_conflicting_printed_examples',
  'classical_winner_seasonal_rescue_rules',
] as const;
