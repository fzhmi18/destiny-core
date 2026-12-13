import { DestinyValidationError } from '../types/errors.js';
import type { DestinyGraph, GraphEdge, GraphNode, InvariantViolation } from '../graph/types.js';
import type { CanonicalTimeContext, SeededRng } from '../kernel/index.js';
import type {
  ClauseKey,
  ConfidenceLevel,
  ObservabilityLimitation,
  ParadigmCategory,
  QuestionDomain,
  RuleProfile,
  SystemId,
  ThemeDomain,
} from '../types/index.js';

export type AllowedPluginLicenseSpdx =
  'MIT' | 'ISC' | 'Apache-2.0' | 'BSD-2-Clause' | 'BSD-3-Clause' | '0BSD';

const ALLOWED_PLUGIN_LICENSES = new Set<string>([
  'MIT',
  'ISC',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  '0BSD',
]);

/** Structural schema validator interface compatible with Zod schemas (zero `any`) */
export interface PluginSchemaValidator<TOutput> {
  parse(data: unknown): TOutput;
}

export interface SystemExecutionContext {
  readonly timeContext: CanonicalTimeContext;
  readonly ruleProfile: RuleProfile;
  readonly mode: 'lite' | 'full';
  readonly questionDomain?: QuestionDomain;
  readonly rng: SeededRng;
}

export interface ThemeSignalProjection {
  readonly theme: ThemeDomain;
  readonly deltaWeight: number;
  readonly confidence: ConfidenceLevel;
  readonly evidenceNodeIds: readonly string[];
  readonly clauseKey: ClauseKey;
}

export interface SystemExecutionOutput {
  readonly systemId: SystemId;
  readonly paradigm: ParadigmCategory;
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
  readonly observabilityLimitations: readonly ObservabilityLimitation[];
  readonly discreteRagTokens: readonly string[];
  readonly themeProjections?: readonly ThemeSignalProjection[];
}

export interface MetaphysicsSystemPlugin<TInput = unknown, TOptions = unknown> {
  readonly systemId: SystemId;
  readonly pluginVersion: string;
  readonly paradigm: ParadigmCategory;
  readonly licenseSpdx: AllowedPluginLicenseSpdx;
  readonly requiresQuestionDomain: boolean;
  readonly inputSchema: PluginSchemaValidator<TInput>;
  readonly optionsSchema: PluginSchemaValidator<TOptions>;
  readonly defaultOptions: TOptions;
  execute(ctx: SystemExecutionContext, input: TInput, options: TOptions): SystemExecutionOutput;
  checkInvariants?(graph: DestinyGraph): readonly InvariantViolation[];
}

export type AnyMetaphysicsPlugin = MetaphysicsSystemPlugin<unknown, unknown>;

export function validatePluginDescriptor<TInput, TOptions>(
  plugin: MetaphysicsSystemPlugin<TInput, TOptions>,
): void {
  if (!plugin.systemId || typeof plugin.systemId !== 'string') {
    throw new TypeError('Plugin systemId must be a non-empty string.');
  }
  if (!ALLOWED_PLUGIN_LICENSES.has(plugin.licenseSpdx)) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      `Plugin "${plugin.systemId}" license "${plugin.licenseSpdx}" violates permissive SPDX policy.`,
    );
  }
  if (plugin.paradigm === 'B_DIVINATION' && !plugin.requiresQuestionDomain) {
    throw new DestinyValidationError(
      'ERR_QUESTION_DOMAIN_REQUIRED',
      `Paradigm B divination plugin "${plugin.systemId}" must declare requiresQuestionDomain: true.`,
    );
  }
}

export interface PluginRegistry {
  register<TInput, TOptions>(plugin: MetaphysicsSystemPlugin<TInput, TOptions>): void;
  get(systemId: SystemId): AnyMetaphysicsPlugin | undefined;
  has(systemId: SystemId): boolean;
  list(): readonly AnyMetaphysicsPlugin[];
}

export function createPluginRegistry(
  initialPlugins?: readonly MetaphysicsSystemPlugin<never, never>[],
): PluginRegistry {
  const map = new Map<SystemId, AnyMetaphysicsPlugin>();

  const registry: PluginRegistry = {
    register<TInput, TOptions>(plugin: MetaphysicsSystemPlugin<TInput, TOptions>): void {
      validatePluginDescriptor(plugin);
      if (map.has(plugin.systemId)) {
        throw new Error(`Duplicate MetaphysicsSystemPlugin registration for "${plugin.systemId}".`);
      }
      map.set(plugin.systemId, plugin as unknown as AnyMetaphysicsPlugin);
    },
    get(systemId: SystemId): AnyMetaphysicsPlugin | undefined {
      return map.get(systemId);
    },
    has(systemId: SystemId): boolean {
      return map.has(systemId);
    },
    list(): readonly AnyMetaphysicsPlugin[] {
      return Array.from(map.values()).sort((a, b) => a.systemId.localeCompare(b.systemId));
    },
  };

  for (const p of initialPlugins ?? []) {
    registry.register(p);
  }
  return registry;
}
