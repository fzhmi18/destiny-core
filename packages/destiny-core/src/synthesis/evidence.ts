import { DestinyValidationError } from '../types/errors.js';
import {
  alignTemporalSlices,
  computeSpringLichunDiscrepancy,
  type TemporalSliceInput,
} from '../kernel/index.js';
import type { DagStepDefinition, GraphNode, GraphEdge } from '../graph/index.js';
import type { SystemId, ThemeDomain } from '../types/index.js';
export type LifeDomainTag = ThemeDomain;
export interface SynthesisTemporalContext {
  /** Defaults to the year containing asOfUtcMs in ianaTimeZone when provided. */
  readonly referenceYear?: number;
  readonly asOfUtcMs?: number;
  readonly ianaTimeZone?: string;
}
export interface LifeDomainEvidence {
  readonly id: string;
  readonly systemId: SystemId;
  readonly domain: LifeDomainTag;
  readonly polarity: 'support' | 'challenge' | 'neutral';
  readonly facet: string;
  readonly nodeIds: readonly string[];
  readonly temporal?: TemporalSliceInput;
}
export interface SynthesisRelation {
  readonly leftEvidenceId: string;
  readonly rightEvidenceId: string;
  readonly domain: LifeDomainTag;
  readonly relationType: 'CORROBORATES' | 'COMPLEMENTS' | 'CONFLICTS_WITH';
  readonly overlapRatio: number;
  readonly intersection: { readonly startUtcMs: number; readonly endUtcMs: number } | null;
}
function compareEvidence(a: LifeDomainEvidence, b: LifeDomainEvidence): SynthesisRelation | null {
  if (
    a.systemId === b.systemId ||
    a.domain !== b.domain ||
    Boolean(a.temporal) !== Boolean(b.temporal)
  )
    return null;
  const alignment = a.temporal && b.temporal ? alignTemporalSlices([a.temporal, b.temporal]) : null;
  if (alignment && alignment.globalIntersectionDurationMs === 0) return null;
  const relationType = classifyRelation(a, b);
  return {
    leftEvidenceId: a.id,
    rightEvidenceId: b.id,
    domain: a.domain,
    relationType,
    overlapRatio: alignment?.globalOverlapRatio ?? 1,
    intersection: alignment
      ? {
          startUtcMs: alignment.globalIntersectionStartUtcMs as number,
          endUtcMs: alignment.globalIntersectionEndUtcMs as number,
        }
      : null,
  };
}
function classifyRelation(
  a: LifeDomainEvidence,
  b: LifeDomainEvidence,
): SynthesisRelation['relationType'] {
  if (a.facet !== b.facet || a.polarity === 'neutral' || b.polarity === 'neutral')
    return 'COMPLEMENTS';
  return a.polarity === b.polarity ? 'CORROBORATES' : 'CONFLICTS_WITH';
}
export function synthesizeEvidence(
  evidence: readonly LifeDomainEvidence[],
  options: SynthesisTemporalContext = {},
) {
  validateEvidence(evidence);
  const referenceYear = resolveReferenceYear(options);
  const relations = evidence.flatMap((a, i) =>
    evidence.slice(i + 1).flatMap((b) => {
      const relation = compareEvidence(a, b);
      return relation ? [relation] : [];
    }),
  );
  const discrepancy =
    referenceYear !== undefined
      ? computeSpringLichunDiscrepancy(referenceYear, options.ianaTimeZone)
      : undefined;
  const warning =
    discrepancy &&
    discrepancy.hasStaggerAlert &&
    (options.asOfUtcMs === undefined ||
      (options.asOfUtcMs >= discrepancy.windowStartUtcMs &&
        options.asOfUtcMs < discrepancy.windowEndUtcMs));
  return { evidence: [...evidence], relations, boundaryWarning: warning ? discrepancy : null };
}
function resolveReferenceYear(options: SynthesisTemporalContext): number | undefined {
  if (options.asOfUtcMs === undefined) return options.referenceYear;
  if (!Number.isFinite(options.asOfUtcMs))
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid synthesis asOfUtcMs.');
  const year = Number(
    new Intl.DateTimeFormat('en', {
      year: 'numeric',
      timeZone: options.ianaTimeZone ?? 'Asia/Shanghai',
    }).format(new Date(options.asOfUtcMs)),
  );
  return options.referenceYear ?? year;
}
function validateEvidence(evidence: readonly LifeDomainEvidence[]): void {
  if (new Set(evidence.map((e) => e.id)).size !== evidence.length)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Duplicate synthesis evidence ID.');
  for (const e of evidence) {
    if (!e.nodeIds.length)
      throw new DestinyValidationError(
        'ERR_MISSING_EVIDENCE',
        'Synthesis evidence requires graph provenance.',
      );
    if (e.temporal && e.temporal.systemId !== e.systemId)
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        'Temporal slice owner differs from evidence owner.',
      );
    if (e.temporal) alignTemporalSlices([e.temporal]);
  }
}
/** Phase 5B adapters implement the same evidence interface; no core system switch required. */
export interface LifeDomainAdapter<T> {
  readonly systemId: SystemId;
  map(input: T): readonly LifeDomainEvidence[];
}
export function mapTaggedNodes(
  nodes: readonly GraphNode[],
  systemId: SystemId,
): LifeDomainEvidence[] {
  return nodes
    .filter((n) => n.systemId === systemId)
    .flatMap((n) =>
      n.themeTags.map((domain) => ({
        id: `${n.nodeId}:${domain}`,
        systemId,
        domain,
        polarity: 'neutral' as const,
        facet: n.kind,
        nodeIds: [n.nodeId],
      })),
    );
}
export function buildSynthesisStep(
  evidence: readonly LifeDomainEvidence[],
  dependsOnSteps: readonly string[],
  temporalContext: SynthesisTemporalContext = {},
): DagStepDefinition {
  return {
    stepId: 'synthesis:L3',
    systemId: 'synthesis',
    phaseLabel: 'L3 Temporal evidence relations',
    dependsOnSteps,
    execute(nodesById) {
      for (const e of evidence)
        for (const id of e.nodeIds) {
          if (nodesById.get(id)?.systemId !== e.systemId)
            throw new DestinyValidationError(
              'ERR_MISSING_EVIDENCE',
              `Invalid synthesis provenance: ${id}`,
            );
        }
      const result = synthesizeEvidence(evidence, temporalContext);
      const nodes: GraphNode[] = evidence.map((e) => ({
        nodeId: `synthesis:${e.id}`,
        systemId: 'synthesis',
        kind: 'life_domain_evidence',
        payload: { ...e },
        dependsOn: e.nodeIds,
        confidence: 'heuristic',
        themeTags: [e.domain],
        ruleRefs: [],
        clauseKeys: ['synthesis:domain_evidence'],
      }));
      const edges: GraphEdge[] = result.relations.map((r, i) => ({
        edgeId: `synthesis:relation:${i}`,
        systemId: 'synthesis',
        relationType: r.relationType,
        sourceNodeId: `synthesis:${r.leftEvidenceId}`,
        targetNodeId: `synthesis:${r.rightEvidenceId}`,
        participantNodeIds: [`synthesis:${r.leftEvidenceId}`, `synthesis:${r.rightEvidenceId}`],
        state: 'ACTIVE',
        confidence: 'heuristic',
        weight: 1,
        metadata: { domain: r.domain, overlapRatio: r.overlapRatio, ...(r.intersection ?? {}) },
        ruleRefs: [],
        clauseKeys: [`synthesis:${r.relationType.toLowerCase()}`],
      }));
      const warning = result.boundaryWarning;
      if (warning)
        nodes.push({
          nodeId: 'synthesis:boundary_warning',
          systemId: 'synthesis',
          kind: 'temporal_boundary_warning',
          payload: { ...warning },
          dependsOn: [],
          confidence: 'exact',
          themeTags: [],
          ruleRefs: [],
          clauseKeys: [warning.alertClauseKey],
        });
      return {
        nodes,
        edges,
        limitations: warning
          ? [
              {
                code: 'SPRING_LICHUN_STAGGER',
                systemId: 'kernel',
                affectedNodeIds: ['synthesis:boundary_warning'],
                severity: 'warning',
                clauseKey: warning.alertClauseKey,
              },
            ]
          : [],
      };
    },
  };
}
