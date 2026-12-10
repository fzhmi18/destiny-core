import type { GraphPredicate, GraphQueryResult } from '../graph/index.js';
import type { ClauseKey } from '../types/index.js';

export interface StructuredAiClaim {
  readonly claimId: string;
  readonly assertionPredicate: GraphPredicate;
  readonly claimedConfidence?: 'exact' | 'derived' | 'heuristic';
}

export interface ClaimVerificationReport {
  readonly claimId: string;
  readonly verified: boolean;
  readonly queryResult: GraphQueryResult;
  readonly mismatchReasonClauseKey?: ClauseKey;
}
