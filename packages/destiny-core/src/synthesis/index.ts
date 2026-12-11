import type { ClauseKey, SystemId, ThemeDomain } from '../types/index.js';
export * from './evidence.js';

export type SynthesisRelationType = 'CORROBORATES' | 'COMPLEMENTS' | 'CONFLICTS_WITH';

export interface CrossSystemTension {
  readonly theme: ThemeDomain;
  readonly relationType: SynthesisRelationType;
  readonly leftSystem: SystemId;
  readonly rightSystem: SystemId;
  readonly leftEvidenceNodeIds: readonly string[];
  readonly rightEvidenceNodeIds: readonly string[];
  readonly temporalOverlapRatio: number;
  readonly clauseKeys: readonly ClauseKey[];
}
