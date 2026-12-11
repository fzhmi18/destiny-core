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
  | 'TAIYI_PENDING_CLASSICAL_COLLATION'
  | 'TAIYI_CLASSICAL_TABLE_DISAGREEMENTS'
  | 'TAIYI_DAY_ANCHOR_PENDING_COLLATION'
  | 'TAIYI_REQUESTED_EPOCH_VARIANT'
  | 'TAIYI_REVERSED_COUNT_VARIANT'
  | 'TAIYI_CENTRAL_PALACE_VARIANT'
  | 'taiyi_life_chart_classical_heuristic'
  | 'BIRTH_TIME_BOUNDARY_SENSITIVE'
  | 'SPRING_LICHUN_STAGGER'
  | 'SOUTHERN_HEMISPHERE_CONTROVERSY'
  | 'UNKNOWN_BIRTH_HOUR_THREE_PILLAR';

export interface ObservabilityLimitation {
  readonly code: ObservabilityLimitationCode;
  readonly systemId: SystemId | 'kernel';
  readonly affectedNodeIds: readonly string[];
  readonly severity: 'info' | 'warning' | 'critical_boundary';
  readonly clauseKey: ClauseKey;
}
