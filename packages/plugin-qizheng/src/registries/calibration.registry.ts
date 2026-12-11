/** Intentionally no guessed boundary degrees or standard Ziqi anchor. */
export const QIZHENG_CALIBRATION_REGISTRY = [
  {
    id: 'tropical_yixiang_mansion',
    calibrationStatus: 'pending_collation',
    data: null,
    source:
      'Qinding Yixiang Kaocheng; distance-star selection, epoch and ecliptic projection require collation',
  },
  {
    id: 'sidereal_true_mansion',
    calibrationStatus: 'pending_collation',
    data: null,
    source: 'Caller-supplied audited J2000 distance-star catalog and explicit sidereal offset',
  },
  {
    id: 'ancient_fixed_mansion',
    calibrationStatus: 'pending_collation',
    data: null,
    source:
      'Guolao Xingzong ancient mansion degree table; historical degree scale must be established',
  },
  {
    id: 'guolao_standard_28y',
    calibrationStatus: 'pending_collation',
    data: null,
    source: '28-year linear period supported; historical anchor is not established',
  },
  {
    id: 'dongwei_entry_age',
    calibrationStatus: 'pending_collation',
    data: null,
    source: '15/10/11/15/8/7/11/4.5/4.5/4.5/5/5 song confirmed; starting-age variants uncollated',
  },
  {
    id: 'zhuluo_three_limits',
    calibrationStatus: 'pending_collation',
    data: null,
    source:
      'Three explicit starting longitudes/rates supported as custom engine, historical variants uncollated',
  },
] as const;
