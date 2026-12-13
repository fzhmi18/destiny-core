import { DestinyValidationError } from '../types/errors.js';
import { executeDestinyDag, type ExecuteDestinyDagParams } from './dag-executor.js';
import {
  hashCanonical,
  isCanonicalTimeContext,
  resolveCanonicalTimeContext,
} from '../kernel/index.js';
import { baziPlugin } from '../systems/bazi/index.js';
import {
  buildZiweiSteps,
  DEFAULT_ZIWEI_PROFILE,
  QUANSHU_SIHUA,
  QINTIAN_SIHUA,
  ZHONGZHOU_SIHUA,
  type ZiweiRuleProfile,
} from '../systems/ziwei/index.js';
import {
  buildAstrologySteps,
  DEFAULT_ASTROLOGY_PROFILE,
  type AstrologyRuleProfile,
} from '../systems/astrology/index.js';
import { DEFAULT_ORTHODOX_PROFILE, type RuleProfile } from '../types/index.js';
import type { DestinyGraph } from './types.js';

export interface ExecutePhase2Params extends ExecuteDestinyDagParams {
  readonly gender: 'male' | 'female';
  readonly ziweiProfile?: ZiweiRuleProfile;
  readonly astrologyProfile?: AstrologyRuleProfile;
}
/** One canonical time anchor for all three systems; no additional solar correction. */
export function executePhase2Dag(params: ExecutePhase2Params): DestinyGraph {
  const time = isCanonicalTimeContext(params.time)
    ? params.time
    : resolveCanonicalTimeContext({
        ...params.time,
        ...(params.ruleProfile ? { ruleProfile: params.ruleProfile } : {}),
      });
  const ziweiProfile = params.ziweiProfile ?? ziweiFromRuleProfile(params.ruleProfile);
  const astrologyProfile = params.astrologyProfile ?? astrologyFromRuleProfile(params.ruleProfile);
  const base = params.ruleProfile ?? DEFAULT_ORTHODOX_PROFILE;
  const fingerprint = hashCanonical({ ziweiProfile, astrologyProfile }).slice(0, 16);
  return executeDestinyDag({
    ...params,
    time,
    ruleProfile: { ...base, profileId: `phase2:${base.profileId}:${fingerprint}` },
    plugins: [baziPlugin, ...(params.plugins ?? [])],
    systemInputs: {
      ...params.systemInputs,
      bazi: {
        gender: params.gender,
        ...(params.systemInputs?.bazi as Record<string, unknown> | undefined),
      },
    },
    customSteps: [
      ...buildZiweiSteps(time, params.gender, ziweiProfile),
      ...buildAstrologySteps(time, astrologyProfile),
      ...(params.customSteps ?? []),
    ],
  });
}
function ziweiFromRuleProfile(profile: RuleProfile | undefined): ZiweiRuleProfile {
  if (!profile) return DEFAULT_ZIWEI_PROFILE;
  const sihua = profile.ziwei.sihuaSchool;
  const table =
    sihua === 'zhongzhou_flying'
      ? ZHONGZHOU_SIHUA
      : sihua === 'quanshu_orthodox'
        ? QUANSHU_SIHUA
        : QINTIAN_SIHUA;
  return {
    ...DEFAULT_ZIWEI_PROFILE,
    sihuaTable: table,
    sihuaSource: sihua,
    school:
      sihua === 'zhongzhou_flying'
        ? 'zhongzhou'
        : sihua === 'quanshu_orthodox'
          ? 'sanhe'
          : 'feixing',
    leapMonthPolicy: profile.ziwei.leapMonthPolicy,
    lateZiPolicy: profile.time.ziHourSplitMode === 'roll_day_at_23' ? 'next_day' : 'current_day',
  };
}
function astrologyFromRuleProfile(profile: RuleProfile | undefined): AstrologyRuleProfile {
  if (!profile) return DEFAULT_ASTROLOGY_PROFILE;
  const houseSystem = profile.astrology.houseSystem;
  if (houseSystem === 'alcabitius' || houseSystem === 'regiomontanus')
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Phase 2 adapter requires one of its five supported house systems.',
    );
  return { ...DEFAULT_ASTROLOGY_PROFILE, zodiac: profile.astrology.zodiacMode, houseSystem };
}
