import type { CanonicalTimeContext } from '../kernel/index.js';
import type { DeductionLedgerStep } from '../projectors/workbench/index.js';
import type {
  ClauseKey,
  ConfidenceLevel,
  EdgeLifecycleState,
  ObservabilityLimitation,
  QuestionDomain,
  RuleRef,
  SystemId,
  ThemeDomain,
} from '../types/index.js';

export type DagExecutionMode = 'lite' | 'full';
export type GraphOwnerId = SystemId | 'kernel' | 'synthesis' | 'overlay';

export interface GraphNode {
  readonly nodeId: string;
  readonly systemId: GraphOwnerId;
  readonly kind: string;
  readonly confidence: ConfidenceLevel;
  readonly dependsOn: readonly string[];
  readonly themeTags: readonly ThemeDomain[];
  readonly payload: Readonly<Record<string, unknown>>;
  readonly ruleRefs: readonly RuleRef[];
  readonly clauseKeys: readonly ClauseKey[];
}

export interface GraphEdge {
  readonly edgeId: string;
  readonly systemId: GraphOwnerId;
  readonly relationType: string;
  readonly sourceNodeId: string;
  readonly targetNodeId: string;
  readonly participantNodeIds: readonly string[];
  readonly state: EdgeLifecycleState;
  readonly confidence: ConfidenceLevel;
  readonly weight: number;
  readonly metadata: Readonly<Record<string, string | number | boolean>>;
  readonly ruleRefs: readonly RuleRef[];
  readonly clauseKeys: readonly ClauseKey[];
}

export interface RagFeatureSignature {
  readonly schemaVersion: '1.0';
  readonly activeSystems: readonly SystemId[];
  readonly discreteTokens: readonly string[];
  readonly themeVector: Readonly<Record<ThemeDomain, number>>;
  readonly signatureHash: string;
}

export interface OverlayHitRecord {
  readonly overlayId: string;
  readonly customRuleId: string;
  readonly affectedIds: readonly string[];
}

export interface DestinyGraph {
  readonly overlayBindings?: readonly {
    readonly overlayId: string;
    readonly version: string;
    readonly overlayHash: string;
    readonly baseGraphHash: string;
    readonly baseThemeWeights?: Readonly<Record<ThemeDomain, number>>;
  }[];
  query(predicate: GraphPredicate): GraphQueryResult;
  readonly schemaVersion: '1.0';
  readonly mode: DagExecutionMode;
  readonly profileId: string;
  readonly profileVersion: string;
  readonly questionDomain?: QuestionDomain;
  readonly activeSystems: readonly SystemId[];
  readonly timeContext: CanonicalTimeContext;
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
  readonly themeWeights: Readonly<Record<ThemeDomain, number>>;
  readonly observabilityLimitations: readonly ObservabilityLimitation[];
  readonly deductionLedger: readonly DeductionLedgerStep[];
  readonly overlayHitTrace: readonly OverlayHitRecord[];
  readonly ragSignature: RagFeatureSignature;
  readonly graphHash: string;
}

export type GraphPredicate =
  | {
      readonly kind: 'not';
      readonly predicate: GraphPredicate;
      readonly evidenceNodeIds: readonly string[];
    }
  | { readonly kind: 'all'; readonly predicates: readonly GraphPredicate[] }
  | { readonly kind: 'any'; readonly predicates: readonly GraphPredicate[] }
  | { readonly kind: 'has_node'; readonly nodeId: string }
  | {
      readonly kind: 'node_field_equals';
      readonly nodeId: string;
      readonly field: string;
      readonly expected: string | number | boolean;
    }
  | {
      readonly kind: 'has_edge';
      readonly relationType: string;
      readonly state?: EdgeLifecycleState;
      readonly participantNodeId?: string;
      readonly sourceNodeId?: string;
      readonly targetNodeId?: string;
      readonly metadata?: Readonly<Record<string, string | number | boolean>>;
    };

export interface GraphQueryResult {
  readonly matched: boolean;
  readonly matchedNodeIds: readonly string[];
  readonly matchedEdgeIds: readonly string[];
  readonly effectiveConfidence: ConfidenceLevel | null;
}

export interface GraphDiff {
  readonly changedEdges: readonly {
    readonly edgeId: string;
    readonly metadataChanged: boolean;
    readonly weightChanged: boolean;
    readonly endpointsChanged: boolean;
  }[];
  readonly leftProfileId: string;
  readonly rightProfileId: string;
  readonly leftGraphHash: string;
  readonly rightGraphHash: string;
  readonly identical: boolean;
  readonly pillarChangedFlags: {
    readonly year: boolean;
    readonly month: boolean;
    readonly day: boolean;
    readonly hour: boolean;
  };
  readonly addedNodeIds: readonly string[];
  readonly removedNodeIds: readonly string[];
  readonly changedNodes: readonly {
    readonly nodeId: string;
    readonly payloadChanged: boolean;
    readonly confidenceChanged: boolean;
  }[];
  readonly addedEdgeIds: readonly string[];
  readonly removedEdgeIds: readonly string[];
  readonly edgeStateTransitions: readonly {
    readonly edgeId: string;
    readonly leftState: EdgeLifecycleState;
    readonly rightState: EdgeLifecycleState;
  }[];
  readonly themeWeightDeltas: Readonly<Record<ThemeDomain, number>>;
}

export interface InvariantViolation {
  readonly code: string;
  readonly severity: 'error' | 'warning';
  readonly message: string;
  readonly offendingIds: readonly string[];
}

export interface InvariantCheckReport {
  readonly passed: boolean;
  readonly checkedCount: number;
  readonly violations: readonly InvariantViolation[];
}
