import type { ClauseKey } from '../types/index.js';

export type BoundarySensitivityKind =
  | 'SOLAR_TERM_CROSSING'
  | 'ZI_HOUR_BOUNDARY'
  | 'MIDNIGHT_BOUNDARY'
  | 'SHICHEN_BOUNDARY'
  | 'DST_TRANSITION';

export interface BoundarySensitivityAlert {
  readonly kind: BoundarySensitivityKind;
  readonly distanceSeconds: number;
  readonly alternativeEffectSummaryKey: ClauseKey;
}

/** Detects all active boundary sensitivity alerts within `windowMinutes` threshold */
export function detectBoundaryAlerts(params: {
  readonly windowMinutes: number;
  readonly secondsToPrevJieqi: number;
  readonly secondsToNextJieqi: number;
  readonly secondsSinceEffectiveMidnight: number;
  readonly secondsToNearestHourBoundary: number;
  readonly nearDstTransitionSeconds: number | null;
  readonly wasInSpringGap: boolean;
  readonly wasInAutumnFold: boolean;
}): readonly BoundarySensitivityAlert[] {
  const thresholdSec = Math.max(0, params.windowMinutes * 60);
  const alerts: BoundarySensitivityAlert[] = [];

  const minJieqiSec = Math.min(params.secondsToPrevJieqi, params.secondsToNextJieqi);
  if (minJieqiSec <= thresholdSec) {
    alerts.push({
      kind: 'SOLAR_TERM_CROSSING',
      distanceSeconds: Math.round(minJieqiSec),
      alternativeEffectSummaryKey: 'kernel:boundary.solar_term_crossing',
    });
  }

  const sec = ((params.secondsSinceEffectiveMidnight % 86400) + 86400) % 86400;
  const dist00 = Math.min(sec, 86400 - sec);
  const dist23 = Math.abs(sec - 82800);

  if (dist00 <= thresholdSec) {
    alerts.push({
      kind: 'MIDNIGHT_BOUNDARY',
      distanceSeconds: Math.round(dist00),
      alternativeEffectSummaryKey: 'kernel:boundary.zi_hour_crossing',
    });
  } else if (dist23 <= thresholdSec) {
    alerts.push({
      kind: 'ZI_HOUR_BOUNDARY',
      distanceSeconds: Math.round(dist23),
      alternativeEffectSummaryKey: 'kernel:boundary.zi_hour_crossing',
    });
  } else if (params.secondsToNearestHourBoundary <= thresholdSec) {
    alerts.push({
      kind: 'SHICHEN_BOUNDARY',
      distanceSeconds: Math.round(params.secondsToNearestHourBoundary),
      alternativeEffectSummaryKey: 'kernel:boundary.shichen_crossing',
    });
  }

  if (
    params.wasInSpringGap ||
    params.wasInAutumnFold ||
    (params.nearDstTransitionSeconds !== null && params.nearDstTransitionSeconds <= thresholdSec)
  ) {
    alerts.push({
      kind: 'DST_TRANSITION',
      distanceSeconds: Math.round(params.nearDstTransitionSeconds ?? 0),
      alternativeEffectSummaryKey: 'kernel:boundary.dst_transition',
    });
  }

  return alerts;
}
