import { evaluateGraphPredicate } from '../graph/serializer.js';
import type { DestinyGraph, GraphPredicate, GraphQueryResult } from '../graph/types.js';
import { CONFIDENCE_RANK } from '../types/index.js';
import { parseChineseFact } from './text-facts.js';
import { splitClaimText } from './split-text.js';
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

/** Fail closed: unsupported prose is retained as an unverified claim. */
export function verifyAiClaims(
  graph: DestinyGraph,
  claimsOrText: readonly StructuredAiClaim[] | string,
): readonly ClaimVerificationReport[] {
  if (typeof claimsOrText === 'string') {
    return splitClaimText(claimsOrText)
      .filter((s) => s.trim())
      .map((text, index) => {
        const fact = parseChineseFact(graph, text.trim());
        const parsed = fact
          ? { claimId: `text:${index}`, assertionPredicate: fact }
          : parseFactStatement(text.trim(), `text:${index}`);
        if (parsed) return verifyOne(graph, parsed);
        return {
          claimId: `text:${index}`,
          verified: false,
          queryResult: {
            matched: false,
            matchedNodeIds: [],
            matchedEdgeIds: [],
            effectiveConfidence: null,
          },
          mismatchReasonClauseKey: 'verifier:unsupported_statement',
        };
      });
  }
  return claimsOrText.map((claim) => verifyOne(graph, claim));
}

function verifyOne(graph: DestinyGraph, claim: StructuredAiClaim): ClaimVerificationReport {
  const queryResult = evaluateGraphPredicate(graph, claim.assertionPredicate);
  const confidence = queryResult.effectiveConfidence;
  const inflated =
    confidence !== null &&
    claim.claimedConfidence !== undefined &&
    CONFIDENCE_RANK[claim.claimedConfidence] > CONFIDENCE_RANK[confidence];
  const verified = queryResult.matched && !inflated;
  return {
    claimId: claim.claimId,
    verified,
    queryResult,
    ...(!verified
      ? {
          mismatchReasonClauseKey: inflated
            ? ('verifier:confidence_inflation' as const)
            : ('verifier:graph_mismatch' as const),
        }
      : {}),
  };
}

/** Supported prose is an explicit fact DSL: node[ID].path = JSON scalar. */
function parseFactStatement(text: string, claimId: string): StructuredAiClaim | null {
  const match = /^node\[([^\]]+)\]\.([\w.]+)\s*=\s*(.+)$/u.exec(text);
  if (!match) return null;
  try {
    const expected: unknown = JSON.parse(match[3] ?? 'null');
    if (!['string', 'number', 'boolean'].includes(typeof expected)) return null;
    return {
      claimId,
      assertionPredicate: {
        kind: 'node_field_equals',
        nodeId: match[1] ?? '',
        field: match[2] ?? '',
        expected: expected as string | number | boolean,
      },
    };
  } catch {
    return null;
  }
}
