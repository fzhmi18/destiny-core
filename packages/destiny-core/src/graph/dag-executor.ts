import { DestinyValidationError } from '../types/errors.js';
import {
  createSeededRng,
  guardNoSecondarySolarCorrection,
  isCanonicalTimeContext,
  resolveCanonicalTimeContext,
  type CanonicalTimeContext,
  type CanonicalTimeInput,
} from '../kernel/index.js';
import type { AnyMetaphysicsPlugin, PluginRegistry } from '../plugin/index.js';
import type { DeductionLedgerStep } from '../projectors/workbench/index.js';
import {
  ALL_THEME_DOMAINS,
  DEFAULT_ORTHODOX_PROFILE,
  minConfidence,
  type ClauseKey,
  type ConfidenceLevel,
  type ObservabilityLimitation,
  type QuestionDomain,
  type RuleOverlay,
  type RuleProfile,
  type RuleRef,
  type SystemId,
  type ThemeDomain,
} from '../types/index.js';
import { buildKernelBaselineSteps } from './kernel-steps.js';
import { applyRuleOverlay } from './overlay-engine.js';
import {
  buildRagFeatureSignature,
  computeDestinyGraphHash,
  sortEdgesCanonically,
  sortNodesCanonically,
  bindGraphQuery,
} from './serializer.js';
import type {
  DagExecutionMode,
  DestinyGraph,
  GraphEdge,
  GraphNode,
  GraphOwnerId,
} from './types.js';

export class DagCycleError extends Error {
  public readonly code = 'ERR_DAG_CYCLE' as const;
  public constructor(message: string) {
    super(message);
    this.name = 'DagCycleError';
  }
}

export class DagDependencyError extends Error {
  public readonly code = 'ERR_DAG_UNRESOLVED_DEPENDENCY' as const;
  public constructor(message: string) {
    super(message);
    this.name = 'DagDependencyError';
  }
}

export interface DagStepOutput {
  readonly nodes: readonly GraphNode[];
  readonly edges?: readonly GraphEdge[];
  readonly limitations?: readonly ObservabilityLimitation[];
  readonly discreteTokens?: readonly string[];
  readonly themeDeltas?: Partial<Readonly<Record<ThemeDomain, number>>>;
}

export interface DagStepDefinition {
  readonly stepId: string;
  readonly systemId: GraphOwnerId;
  readonly phaseLabel: string;
  readonly dependsOnSteps?: readonly string[];
  execute(nodesById: ReadonlyMap<string, GraphNode>): DagStepOutput;
}

function buildAdjacencyGraph(steps: readonly DagStepDefinition[]): {
  byId: ReadonlyMap<string, DagStepDefinition>;
  inDegree: Map<string, number>;
  dependents: ReadonlyMap<string, readonly string[]>;
} {
  const byId = new Map<string, DagStepDefinition>();
  const inDegree = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const s of steps) {
    if (byId.has(s.stepId)) {
      throw new DagDependencyError(`Duplicate DAG stepId "${s.stepId}".`);
    }
    byId.set(s.stepId, s);
    inDegree.set(s.stepId, 0);
    dependents.set(s.stepId, []);
  }

  for (const s of steps) {
    for (const depId of new Set(s.dependsOnSteps ?? [])) {
      const children = dependents.get(depId);
      if (!children) {
        throw new DagDependencyError(`Step "${s.stepId}" depends on unknown step "${depId}".`);
      }
      inDegree.set(s.stepId, (inDegree.get(s.stepId) ?? 0) + 1);
      children.push(s.stepId);
    }
  }
  return { byId, inDegree, dependents };
}

/** Deterministic Kahn topological sort with lexicographical tie-breaking & cycle guard */
export function topologicalSortSteps(
  steps: readonly DagStepDefinition[],
): readonly DagStepDefinition[] {
  const { byId, inDegree, dependents } = buildAdjacencyGraph(steps);
  const ready = Array.from(inDegree.entries())
    .filter(([, deg]) => deg === 0)
    .map(([id]) => id)
    .sort();

  const ordered: DagStepDefinition[] = [];
  while (ready.length > 0) {
    const nextId = ready.shift() as string;
    const step = byId.get(nextId) as DagStepDefinition;
    ordered.push(step);
    for (const childId of dependents.get(nextId) ?? []) {
      const nextDeg = (inDegree.get(childId) ?? 1) - 1;
      inDegree.set(childId, nextDeg);
      if (nextDeg === 0) {
        ready.push(childId);
        ready.sort();
      }
    }
  }

  if (ordered.length !== steps.length) {
    throw new DagCycleError('Cyclic step dependency detected in Destiny DAG.');
  }
  return ordered;
}

export interface ExecuteDestinyDagParams {
  readonly time: CanonicalTimeContext | CanonicalTimeInput;
  readonly mode?: DagExecutionMode;
  readonly ruleProfile?: RuleProfile;
  readonly questionDomain?: QuestionDomain;
  readonly seed?: string;
  readonly customSteps?: readonly DagStepDefinition[];
  readonly pluginRegistry?: PluginRegistry;
  readonly plugins?: readonly AnyMetaphysicsPlugin[];
  readonly systemInputs?: Readonly<Record<string, unknown>>;
  readonly systemOptions?: Readonly<Record<string, unknown>>;
  readonly overlays?: readonly RuleOverlay[];
}

function normalizeNodeForMode(
  node: GraphNode,
  mode: DagExecutionMode,
  nodesById: ReadonlyMap<string, GraphNode>,
): GraphNode {
  if (nodesById.has(node.nodeId)) {
    throw new DagDependencyError(`Duplicate GraphNode ID "${node.nodeId}".`);
  }
  const parentConfs: ConfidenceLevel[] = [node.confidence];
  for (const depId of node.dependsOn) {
    const parent = nodesById.get(depId);
    if (!parent) {
      throw new DagDependencyError(
        `Node "${node.nodeId}" depends on missing or non-preceding node "${depId}".`,
      );
    }
    parentConfs.push(parent.confidence);
  }
  return {
    ...node,
    confidence: minConfidence(...parentConfs),
    ruleRefs: mode === 'full' ? node.ruleRefs : [],
    clauseKeys: mode === 'full' ? node.clauseKeys : node.clauseKeys.slice(0, 1),
  };
}

function buildPluginSteps(params: {
  plugins: readonly AnyMetaphysicsPlugin[];
  timeCtx: CanonicalTimeContext;
  profile: RuleProfile;
  mode: DagExecutionMode;
  questionDomain: QuestionDomain | undefined;
  seed: string;
  systemInputs: Readonly<Record<string, unknown>>;
  systemOptions: Readonly<Record<string, unknown>>;
}): DagStepDefinition[] {
  const baseRng = createSeededRng(params.seed);
  return params.plugins.map((plugin) => ({
    stepId: `20_plugin_${plugin.systemId}`,
    systemId: plugin.systemId,
    phaseLabel: `L2 Plugin Execution (${plugin.systemId})`,
    dependsOnSteps: ['01_kernel_pillars_and_relations'],
    execute(): DagStepOutput {
      if (plugin.requiresQuestionDomain && !params.questionDomain) {
        throw new DestinyValidationError(
          'ERR_QUESTION_DOMAIN_REQUIRED',
          `Paradigm B system "${plugin.systemId}" requires explicit questionDomain.`,
        );
      }
      const rawInput = params.systemInputs[plugin.systemId] ?? {};
      const rawOpts =
        params.systemOptions[plugin.systemId] ??
        params.profile.plugins?.[plugin.systemId] ??
        plugin.defaultOptions;
      const out = plugin.execute(
        {
          timeContext: params.timeCtx,
          ruleProfile: params.profile,
          mode: params.mode,
          ...(params.questionDomain !== undefined ? { questionDomain: params.questionDomain } : {}),
          rng: baseRng.fork(plugin.systemId),
        },
        plugin.inputSchema.parse(rawInput),
        plugin.optionsSchema.parse(rawOpts),
      );

      const themeDeltas: Partial<Record<ThemeDomain, number>> = {};
      for (const proj of out.themeProjections ?? []) {
        themeDeltas[proj.theme] = (themeDeltas[proj.theme] ?? 0) + proj.deltaWeight;
      }
      return {
        nodes: out.nodes,
        edges: out.edges,
        limitations: out.observabilityLimitations,
        discreteTokens: out.discreteRagTokens,
        themeDeltas,
      };
    },
  }));
}

interface DagAccumulator {
  readonly nodesById: Map<string, GraphNode>;
  readonly edgesById: Map<string, GraphEdge>;
  readonly limitations: ObservabilityLimitation[];
  readonly discreteTokens: string[];
  readonly ledger: DeductionLedgerStep[];
  readonly themeWeights: Record<ThemeDomain, number>;
}

function recordLedgerAndThemes(
  step: DagStepDefinition,
  stepIndex: number,
  mode: DagExecutionMode,
  out: DagStepOutput,
  acc: DagAccumulator,
  trace: {
    producedNodeIds: string[];
    mutatedEdgeIds: string[];
    stepRefs: RuleRef[];
    stepClauses: ClauseKey[];
    stepConfs: ConfidenceLevel[];
  },
): void {
  for (const t of ALL_THEME_DOMAINS) {
    const delta = out.themeDeltas?.[t];
    if (delta !== undefined) {
      acc.themeWeights[t] = Number((acc.themeWeights[t] + delta).toFixed(6));
    }
  }
  if (mode !== 'full') {
    return;
  }
  const confidence = trace.stepConfs.length > 0 ? minConfidence(...trace.stepConfs) : 'exact';
  acc.ledger.push({
    stepIndex,
    systemId: step.systemId === 'overlay' ? 'kernel' : step.systemId,
    phaseLabel: step.phaseLabel,
    producedNodeIds: trace.producedNodeIds,
    mutatedEdgeIds: trace.mutatedEdgeIds,
    confidence,
    ruleRefs: trace.stepRefs,
    clauseKeys: [...new Set(trace.stepClauses)],
  });
}

function runSingleStepIntoAccumulator(
  step: DagStepDefinition,
  stepIndex: number,
  mode: DagExecutionMode,
  acc: DagAccumulator,
): void {
  const out = step.execute(acc.nodesById);
  const trace = {
    producedNodeIds: [] as string[],
    mutatedEdgeIds: [] as string[],
    stepRefs: [] as RuleRef[],
    stepClauses: [] as ClauseKey[],
    stepConfs: [] as ConfidenceLevel[],
  };

  for (const rawNode of out.nodes) {
    const norm = normalizeNodeForMode(rawNode, mode, acc.nodesById);
    acc.nodesById.set(norm.nodeId, norm);
    trace.producedNodeIds.push(norm.nodeId);
    trace.stepConfs.push(norm.confidence);
    trace.stepRefs.push(...norm.ruleRefs);
    trace.stepClauses.push(...norm.clauseKeys);
  }

  for (const rawEdge of out.edges ?? []) {
    if (acc.edgesById.has(rawEdge.edgeId)) {
      throw new DagDependencyError(`Duplicate GraphEdge ID "${rawEdge.edgeId}".`);
    }
    acc.edgesById.set(rawEdge.edgeId, {
      ...rawEdge,
      ruleRefs: mode === 'full' ? rawEdge.ruleRefs : [],
    });
    trace.mutatedEdgeIds.push(rawEdge.edgeId);
    trace.stepConfs.push(rawEdge.confidence);
  }

  if (out.limitations) {
    acc.limitations.push(...out.limitations);
  }
  if (out.discreteTokens) {
    acc.discreteTokens.push(...out.discreteTokens);
  }
  recordLedgerAndThemes(step, stepIndex, mode, out, acc, trace);
}

function collectOrderedPlugins(
  registry: PluginRegistry | undefined,
  extra: readonly AnyMetaphysicsPlugin[] | undefined,
): readonly AnyMetaphysicsPlugin[] {
  const map = new Map<SystemId, AnyMetaphysicsPlugin>();
  for (const p of [...(registry?.list() ?? []), ...(extra ?? [])]) {
    map.set(p.systemId, p);
  }
  return Array.from(map.values()).sort((a, b) => a.systemId.localeCompare(b.systemId));
}

export function executeDestinyDag(params: ExecuteDestinyDagParams): DestinyGraph {
  const mode: DagExecutionMode = params.mode ?? 'full';
  const profile = params.ruleProfile ?? DEFAULT_ORTHODOX_PROFILE;
  const timeCtx = isCanonicalTimeContext(params.time)
    ? guardNoSecondarySolarCorrection(params.time)
    : resolveCanonicalTimeContext({ ...params.time, ruleProfile: profile });

  const activePluginList = collectOrderedPlugins(params.pluginRegistry, params.plugins);
  const sortedSteps = topologicalSortSteps([
    ...buildKernelBaselineSteps(timeCtx, mode),
    ...buildPluginSteps({
      plugins: activePluginList,
      timeCtx,
      profile,
      mode,
      questionDomain: params.questionDomain,
      seed: params.seed ?? `${timeCtx.utcEpochMs}:${profile.profileId}`,
      systemInputs: params.systemInputs ?? {},
      systemOptions: params.systemOptions ?? {},
    }),
    ...(params.customSteps ?? []),
  ]);

  const acc: DagAccumulator = {
    nodesById: new Map(),
    edgesById: new Map(),
    limitations: [],
    discreteTokens: [],
    ledger: [],
    themeWeights: Object.fromEntries(ALL_THEME_DOMAINS.map((t) => [t, 0])) as Record<
      ThemeDomain,
      number
    >,
  };

  sortedSteps.forEach((step, idx) => runSingleStepIntoAccumulator(step, idx, mode, acc));

  const activeSystems = [
    ...new Set([
      ...activePluginList.map((p) => p.systemId),
      ...sortedSteps.flatMap((step) =>
        ['kernel', 'synthesis', 'overlay'].includes(step.systemId)
          ? []
          : [step.systemId as SystemId],
      ),
    ]),
  ].sort();
  const baseWithoutHash: Omit<DestinyGraph, 'graphHash' | 'query'> = {
    schemaVersion: '1.0',
    mode,
    profileId: profile.profileId,
    profileVersion: profile.profileVersion,
    ...(params.questionDomain !== undefined ? { questionDomain: params.questionDomain } : {}),
    activeSystems,
    timeContext: timeCtx,
    nodes: sortNodesCanonically(Array.from(acc.nodesById.values())),
    edges: sortEdgesCanonically(Array.from(acc.edgesById.values())),
    themeWeights: acc.themeWeights,
    observabilityLimitations: acc.limitations,
    deductionLedger: acc.ledger,
    overlayHitTrace: [],
    ragSignature: buildRagFeatureSignature({
      activeSystems,
      discreteTokens: acc.discreteTokens,
      themeVector: acc.themeWeights,
    }),
  };

  let graph: DestinyGraph = bindGraphQuery({
    ...baseWithoutHash,
    graphHash: computeDestinyGraphHash(baseWithoutHash),
  });

  for (const overlay of params.overlays ?? []) {
    graph = applyRuleOverlay(graph, overlay);
  }
  return graph;
}
