import {
  QING_MANSION_BASELINE,
  QING_ZIQI_EPOCH,
  PROJECT_DONGWEI_YEARS,
  PROJECT_ZHULUO_RATES,
  ANCIENT_MANSION_WIDTHS,
} from './baselines.registry.js';
/** Runtime defaults retain source and conversion-policy qualifications. */
export const QIZHENG_CALIBRATION_REGISTRY = [
  {
    id: 'tropical_yixiang_mansion',
    calibrationStatus: 'source_transcribed',
    data: QING_MANSION_BASELINE,
    source: QING_MANSION_BASELINE.source,
  },
  {
    id: 'sidereal_true_mansion',
    calibrationStatus: 'caller_required',
    data: { required: ['distance_star_catalog', 'sidereal_origin'] },
    source: 'Explicit audited catalog; no automatically inferred fixed origin',
  },
  {
    id: 'ancient_fixed_mansion',
    calibrationStatus: 'custom',
    data: ANCIENT_MANSION_WIDTHS,
    source: 'Ancient Han widths normalized to 360; explicit project Jiao-origin alignment',
  },
  {
    id: 'qing_1743_calibration',
    calibrationStatus: 'source_transcribed',
    data: QING_ZIQI_EPOCH,
    source: QING_ZIQI_EPOCH.source,
  },
  {
    id: 'dongwei_entry_age',
    calibrationStatus: 'custom',
    data: { years: PROJECT_DONGWEI_YEARS, yearsAtZeroDegrees: 15, yearsPerDegree: -0.5 },
    source: 'Project degree fraction; selected wealth palace 4.5 versus song variant 5',
  },
  {
    id: 'zhuluo_three_limits',
    calibrationStatus: 'custom',
    data: { rates: PROJECT_ZHULUO_RATES, lifeRelativeOffsets: [0, 120, 240] },
    source: 'User-authorized project comparison paths; not a classical universal Zhuluo formula',
  },
] as const;
