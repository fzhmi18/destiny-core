import type { ClauseKey, SystemId } from './common.js';

export type ObservabilityLimitationCode =
  | 'QIZHENG_PENDING_COLLATION'
  | 'PRINTED_FACTS_NO_HISTORICAL_INSTANT'
  | 'LIUREN_INTERPRETIVE_BOUNDARY'
  | 'LIUREN_MISSING_PARTICIPANT'
  | 'UNOBSERVABLE_EXTERNAL_LUANTOU'
  | 'UNOBSERVABLE_MEIHUA_OMEN'
  | 'MEDICAL_DIAGNOSIS_PROHIBITED'
  | 'CESAREAN_MEDICAL_PRIORITY'
  | 'TAIYI_MODERN_EMPIRICAL_BOUNDARY'
  | 'BIRTH_TIME_BOUNDARY_SENSITIVE'
  | 'SOUTHERN_HEMISPHERE_CONTROVERSY'
  | 'UNKNOWN_BIRTH_HOUR_THREE_PILLAR';

export interface ObservabilityLimitation {
  readonly code: ObservabilityLimitationCode;
  readonly systemId: SystemId | 'kernel';
  readonly affectedNodeIds: readonly string[];
  readonly severity: 'info' | 'warning' | 'critical_boundary';
  readonly clauseKey: ClauseKey;
}
