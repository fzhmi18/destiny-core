import type { ClauseKey, EdgeLifecycleState, SystemId, ThemeDomain } from './common.js';

/** Safe, eval-free declarative condition AST for private lineage rule overlays */
export type OverlayConditionAst =
  | { readonly op: 'node_exists'; readonly nodeKind: string; readonly nodeIdPrefix?: string }
  | {
      readonly op: 'node_payload_eq';
      readonly nodeId: string;
      readonly field: string;
      readonly value: string | number | boolean;
    }
  | {
      readonly op: 'edge_matches';
      readonly relationType: string;
      readonly state?: EdgeLifecycleState;
      readonly sourceNodeId?: string;
      readonly targetNodeId?: string;
    }
  | { readonly op: 'and'; readonly items: readonly OverlayConditionAst[] }
  | { readonly op: 'or'; readonly items: readonly OverlayConditionAst[] }
  | { readonly op: 'not'; readonly item: OverlayConditionAst };

/** Safe declarative mutation actions applied onto a DestinyGraph */
export type OverlayActionAst =
  | {
      readonly kind: 'scale_theme_weight';
      readonly theme: ThemeDomain;
      readonly factor: number;
      readonly reasonClauseKey: ClauseKey;
    }
  | {
      readonly kind: 'emit_derived_node';
      readonly nodeId: string;
      readonly nodeKind: string;
      readonly confidence: 'derived' | 'heuristic';
      readonly clauseKey: ClauseKey;
      readonly themeTags?: readonly ThemeDomain[];
      readonly payload: Readonly<Record<string, string | number | boolean>>;
    }
  | {
      readonly kind: 'override_edge_state';
      readonly edgeId: string;
      readonly nextState: EdgeLifecycleState;
      readonly reasonClauseKey: ClauseKey;
    }
  | {
      readonly kind: 'adjust_theme_weight';
      readonly theme: ThemeDomain;
      readonly delta: number;
      readonly reasonClauseKey: ClauseKey;
    };

export interface OverlayRuleDefinition {
  readonly customRuleId: string;
  readonly targetSystem: SystemId;
  readonly priority: number;
  readonly when: OverlayConditionAst;
  readonly then: readonly OverlayActionAst[];
}

export interface RuleOverlay {
  /** Version of the wire envelope; omitted means schema 1 for legacy callers. */
  readonly schemaVersion?: '1.0';
  /** Optional optimistic lock against the graph BEFORE this overlay. */
  readonly targetGraphHash?: string;
  /** Private prose stays outside the numeric engine, but enters the overlay content hash. */
  readonly clauseDefinitions?: Readonly<Record<ClauseKey, string>>;
  readonly overlayId: string;
  readonly lineageName: string;
  readonly version: string;
  readonly rules: readonly OverlayRuleDefinition[];
}
