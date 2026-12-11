import { MANSIONS_28 } from 'destiny-core/primitives';

/** Huangchao Tongzhi v19: Qianlong Jiazi (1744), ecliptic palace degrees.
 * Minute-resolution transcript witness; not a facsimile-verified Yixiang DMS table.
 * Original Xu=Aries, then You, Shen,...; all values below use the equinox origin.
 */
const QING_DEG_MIN = [
  [200, 16],
  [210, 56],
  [221, 32],
  [239, 22],
  [244, 14],
  [250, 29],
  [267, 41],
  [276, 36],
  [300, 29],
  [308, 9],
  [319, 49],
  [329, 47],
  [349, 54],
  [5, 35],
  [18, 51],
  [30, 23],
  [43, 21],
  [55, 50],
  [64, 53],
  [80, 7],
  [81, 7],
  [91, 43],
  [122, 10],
  [126, 44],
  [143, 43],
  [152, 9],
  [170, 21],
  [187, 11],
] as const;
export const QING_MANSION_BASELINE = {
  registryId: 'huangchao_tongzhi:19:yixiang_1744:minute_transcript:v1',
  source: 'Huangchao Tongzhi v19, Qianlong 9 Jiazi mansion table; Shidianguji CADAL01022243',
  calibrationStatus: 'source_transcribed' as const,
  coordinateFrame: 'tropical_ecliptic_of_date' as const,
  epochUtcIso: '1744-01-01T00:00:00Z',
  precessionArcsecondsPerYear: 51,
  limitations: [
    'minute_resolution',
    'Jiao_Wei_Liu_cross_witness_variants',
    'linear_precession_model',
  ],
  boundaries: QING_DEG_MIN.map(([d, m], i) => ({
    code: MANSIONS_28[i]?.code ?? '',
    startArcseconds: d * 3600 + m * 60,
  })),
};
/** Ancient Han widths, normalized to 360 modern degrees. Jiao is aligned
 * to the Qing Jiao origin as an explicit project comparison convention.
 * Qiufen-equator widths are not claimed to be measured ecliptic boundaries.
 */
export const ANCIENT_MANSION_WIDTHS = [
  12, 9, 15, 5, 5, 18, 11.25, 26, 8, 12, 10, 17, 16, 9, 16, 12, 14, 11, 16, 2, 9, 33, 4, 15, 7, 18,
  18, 17,
] as const;
export const QING_ZIQI_EPOCH = {
  // Modern conversion policy: midnight UTC+8 after the 1743 winter-solstice civil day.
  anchorUtcIso: '1743-12-22T16:00:00Z',
  anchorLongitudeDeg: (270 + 7 * 30 + 17 + 50 / 60 + (14 + 53 / 60) / 3600) % 360,
  periodDays: 1296000 / 126.720777,
  source:
    'Qing Shi Gao v50: Guihai winter solstice next midnight; v48 winter origin; 60 wei/arcsec. UTC+8 modern conversion policy.',
  calibrationStatus: 'source_transcribed' as const,
};
export const PROJECT_DONGWEI_YEARS = [15, 10, 11, 15, 8, 7, 11, 4.5, 4.5, 4.5, 5, 4.5] as const;
/** Explicit project three-path comparison model, not an attested universal Zhuluo rule. */
export const PROJECT_ZHULUO_RATES = [360 / 28, 360 / 28, 360 / 28] as const;
