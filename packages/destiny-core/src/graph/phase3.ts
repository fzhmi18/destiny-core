import { DestinyValidationError } from '../types/errors.js';
import { resolveLegacyProfiles } from './phase3-profiles.js';
import { required } from '../primitives/checked.js';
import { executeDestinyDag, type DagStepDefinition, type DagStepOutput } from './dag-executor.js';
import type { GraphNode, GraphEdge } from './types.js';
import {
  createSeededRng,
  hashCanonical,
  isCanonicalTimeContext,
  resolveCanonicalTimeContext,
  type CanonicalTimeContext,
} from '../kernel/index.js';
import {
  DEFAULT_ORTHODOX_PROFILE,
  ALL_QUESTION_DOMAINS,
  type SystemId,
  type QuestionDomain,
  type RuleRef,
  type ConfidenceLevel,
  type ClauseKey,
} from '../types/index.js';
import { evaluateLiuyao } from '../systems/liuyao/index.js';
import { evaluateQimen } from '../systems/qimen/index.js';
import { evaluateMeihua } from '../systems/meihua/index.js';
import { drawCards } from '../systems/cards/index.js';
import { evaluateAlmanac } from '../systems/almanac/index.js';
import { projectAuspicious } from '../projectors/auspicious/index.js';
import { evaluateFengshui } from '../systems/fengshui/index.js';
import type { Phase3Systems, ExecutePhase3Params } from './phase3.types.js';
export type * from './phase3.types.js';
const SOURCE: Partial<Record<SystemId, string>> = {
  liuyao: 'zengshan_buyi',
  qimen: 'yanbo_diaosou_ge',
  meihua: 'meihua_yishu',
  cards: 'structural_spread_conventions',
  almanac: 'xieji_bianfang_shu',
  fengshui: 'shenshi_xuankongxue',
};
function refs(system: SystemId, kind: string): RuleRef[] {
  return [
    {
      ruleId: `${system}.${kind}.v1`,
      canonSourceId: required(SOURCE[system]),
      sectionCode: kind,
      schoolTag: 'phase3_explicit_v1',
    },
  ];
}
function node(
  system: SystemId,
  id: string,
  kind: string,
  payload: Readonly<Record<string, unknown>>,
  dependsOn: readonly string[] = ['kernel:time:canonical'],
  confidence: ConfidenceLevel = 'derived',
  clauseKeys: readonly ClauseKey[] = [],
): GraphNode {
  return {
    nodeId: `${system}:${id}`,
    systemId: system,
    kind,
    confidence,
    dependsOn,
    themeTags: [],
    payload,
    ruleRefs: refs(system, kind),
    clauseKeys: [`${system}:${kind}`, ...clauseKeys],
  };
}
function step(
  system: SystemId,
  id: string,
  dependencies: readonly string[],
  execute: () => DagStepOutput,
): DagStepDefinition {
  return {
    stepId: `${system}:${id}`,
    systemId: system,
    phaseLabel: `Phase3 ${system} ${id}`,
    dependsOnSteps: dependencies,
    execute,
  };
}
function liuyaoSteps(
  time: CanonicalTimeContext,
  input: NonNullable<Phase3Systems['liuyao']>,
  domain: QuestionDomain,
  seed: string,
): DagStepDefinition[] {
  const result = evaluateLiuyao(
    {
      ...input,
      questionDomain: domain,
      monthBranch: time.pillars.month.branchIndex,
      dayGanzhi: time.pillars.day.ganzhiIndex,
      anchorUtcMs: time.utcEpochMs - time.effectiveSolarDate.secondsSinceMidnight * 1000,
    },
    createSeededRng(`${seed}:liuyao`),
  );
  const { responseWindows: _windows, ...structuralResult } = result;
  const chart = node('liuyao', 'chart', 'chart', structuralResult, [
    'kernel:pillar:month',
    'kernel:pillar:day',
  ]);
  const lineId = (id: string) =>
    id === 'month' ? 'kernel:pillar:month' : id === 'day' ? 'kernel:pillar:day' : `liuyao:${id}`;
  const lineNodes = result.lines.flatMap((l) => [
    node('liuyao', `line:${l.line}`, 'line', { ...l }, ['liuyao:chart']),
    ...(l.transformed
      ? [
          node('liuyao', `changed:${l.line}`, 'changed_line', { ...l.transformed }, [
            `liuyao:line:${l.line}`,
          ]),
        ]
      : []),
  ]);
  const stages = ([1, 2, 3] as const).map((tier) =>
    step(
      'liuyao',
      `tier${tier}`,
      [tier === 1 ? 'liuyao:assembly' : `liuyao:tier${tier - 1}`],
      () => {
        const effects = result.effects.filter((e) => e.tier === tier);
        const edges: GraphEdge[] = effects.map((e, i) => ({
          edgeId: `liuyao:tier${tier}:${i}`,
          systemId: 'liuyao',
          relationType: `LIUYAO_${e.kind.toUpperCase()}`,
          sourceNodeId: lineId(e.source),
          targetNodeId: lineId(e.target),
          participantNodeIds: [lineId(e.source), lineId(e.target)],
          state: e.state,
          confidence: 'derived',
          weight: e.state === 'BLOCKED' ? 0 : 1,
          metadata: { tier, kind: e.kind },
          ruleRefs: refs('liuyao', `tier${tier}`),
          clauseKeys: [`liuyao:tier${tier}`],
        }));
        return {
          nodes: [
            node(
              'liuyao',
              `tier${tier}`,
              'permission_stage',
              { tier, effectCount: edges.length },
              tier === 1 ? lineNodes.map((n) => n.nodeId) : [`liuyao:tier${tier - 1}`],
            ),
          ],
          edges,
          discreteTokens: [
            `liuyao:tier:${tier}`,
            ...effects.map((e) => `liuyao:${e.kind}:${e.state}`),
          ],
        };
      },
    ),
  );
  return [liuyaoAssemblyStep(result, chart, lineNodes), ...stages, liuyaoResponseStep(result)];
}
function liuyaoResponseStep(result: ReturnType<typeof evaluateLiuyao>): DagStepDefinition {
  return step('liuyao', 'response', ['liuyao:tier3'], () => ({
    nodes: [
      node(
        'liuyao',
        'response',
        'response_window',
        { windows: result.responseWindows },
        ['liuyao:tier3'],
        'heuristic',
      ),
    ],
  }));
}
function qimenStep(
  time: CanonicalTimeContext,
  input: NonNullable<Phase3Systems['qimen']>,
  _seed: string,
): DagStepDefinition {
  const c = evaluateQimen(time, input);
  return step('qimen', 'plates', ['01_kernel_pillars_and_relations'], () => ({
    nodes: [
      node('qimen', 'chart', 'chart', { ...c }, ['kernel:time:canonical'], 'derived', [
        ...new Set(c.stemDecisions.map((s) => s.clauseKey)),
      ]),
      ...c.palaces.map((p) =>
        node('qimen', `palace:${p.palace}`, 'palace', { ...p }, ['qimen:chart']),
      ),
    ],
    discreteTokens: [
      `qimen:bureau:${c.dun}:${c.bureau}:${c.yuan}`,
      ...c.stemDecisions.map((s) => `qimen:stem:${s.key}`),
    ],
  }));
}
function meihuaStep(
  time: CanonicalTimeContext,
  input: NonNullable<Phase3Systems['meihua']>,
  _seed: string,
): DagStepDefinition {
  const c = evaluateMeihua({ ...input, monthBranch: time.pillars.month.branchIndex });
  const { stages: _stages, ...chart } = c;
  return step('meihua', 'body_use', ['01_kernel_pillars_and_relations'], () => ({
    nodes: [
      node('meihua', 'chart', 'chart', chart),
      ...c.stages.map((s) =>
        node('meihua', `stage:${s.stage}`, 'stage', { ...s }, ['meihua:chart'], 'heuristic'),
      ),
    ],
    discreteTokens: [
      `meihua:body:${c.body.code}`,
      ...c.stages.map((s) => `meihua:${s.stage}:${s.relationship}`),
    ],
    limitations: [
      {
        code: 'UNOBSERVABLE_MEIHUA_OMEN',
        systemId: 'meihua',
        affectedNodeIds: ['meihua:chart'],
        severity: 'warning',
        clauseKey: 'meihua:external_omen',
      },
    ],
  }));
}
function cardsStep(
  time: CanonicalTimeContext,
  input: NonNullable<Phase3Systems['cards']>,
  seed: string,
): DagStepDefinition {
  const c = drawCards(input, createSeededRng(`${seed}:cards`));
  return step('cards', 'spread', ['00_kernel_time'], () => ({
    nodes: [
      node('cards', 'chart', 'chart', { ...c }),
      ...c.cards.map((card) =>
        node('cards', `position:${card.position}`, 'card', { ...card }, ['cards:chart']),
      ),
    ],
    edges: c.links.map((l, i) => ({
      edgeId: `cards:link:${i}`,
      systemId: 'cards',
      relationType: `CARDS_${l.kind.toUpperCase()}`,
      sourceNodeId: `cards:position:${l.source}`,
      targetNodeId: `cards:position:${l.target}`,
      participantNodeIds: [`cards:position:${l.source}`, `cards:position:${l.target}`],
      state: 'ACTIVE',
      confidence: 'derived',
      weight: 1,
      metadata: { kind: l.kind },
      ruleRefs: refs('cards', 'topology'),
      clauseKeys: ['cards:topology'],
    })),
    discreteTokens: [
      `cards:spread:${c.spread}`,
      ...c.cards.map((card) => `${card.cardId}:${card.reversed ? 'reversed' : 'upright'}`),
    ],
  }));
}
function almanacStep(
  time: CanonicalTimeContext,
  input: NonNullable<Phase3Systems['almanac']>,
  _seed: string,
): DagStepDefinition {
  return step('almanac', 'calendar', ['01_kernel_pillars_and_relations'], () => {
    const c = evaluateAlmanac(time);
    const election = input === true ? null : projectAuspicious(input.election);
    const snapshots =
      input === true
        ? []
        : input.election.participants.map((p) =>
            node(
              'almanac',
              `participant:${p.participantId}`,
              'participant_graph_snapshot',
              { sourceGraph: { ...p.graph }, sourceGraphHash: p.graph.graphHash },
              [],
              'heuristic',
            ),
          );
    return {
      nodes: [
        node('almanac', 'chart', 'chart', { ...c }),
        ...snapshots,
        ...(election
          ? [
              node(
                'almanac',
                'election',
                'election',
                { ...election },
                ['almanac:chart', ...snapshots.map((n) => n.nodeId)],
                'heuristic',
              ),
            ]
          : []),
      ],
      discreteTokens: [
        `almanac:duty:${c.duty}`,
        `almanac:deity:${c.deity}`,
        ...(election
          ? [
              `almanac:election:${election.activity}`,
              ...election.commonUseful.map((e) => `almanac:shared_useful:${e}`),
            ]
          : []),
      ],
      limitations: election?.observabilityLimitations ?? [],
    };
  });
}
function fengshuiStep(
  time: CanonicalTimeContext,
  input: NonNullable<Phase3Systems['fengshui']>,
  _seed: string,
): DagStepDefinition {
  const c = evaluateFengshui({
    ...input,
    completionTime: input.completionTime ?? time,
  });
  return step('fengshui', 'environment', ['00_kernel_time'], () => ({
    nodes: [
      node('fengshui', 'chart', 'chart', { ...c }),
      ...c.palaces.map((p) =>
        node('fengshui', `palace:${p.key}`, 'palace', { ...p }, ['fengshui:chart'], 'derived', [
          p.pair.clauseKey,
        ]),
      ),
    ],
    discreteTokens: [`fengshui:period:${c.period}`, `fengshui:sitting:${c.sittingMountain}`],
    limitations: [
      {
        code: 'UNOBSERVABLE_EXTERNAL_LUANTOU',
        systemId: 'fengshui',
        affectedNodeIds: ['fengshui:chart'],
        severity: 'warning',
        clauseKey: 'fengshui:external_landform',
      },
    ],
  }));
}

export function buildPhase3Steps(
  time: CanonicalTimeContext,
  systems: Phase3Systems,
  questionDomain?: QuestionDomain,
  seed = 'phase3',
): readonly DagStepDefinition[] {
  const hasB = [systems.liuyao, systems.qimen, systems.meihua, systems.cards].some(Boolean);
  if (hasB && !ALL_QUESTION_DOMAINS.includes(questionDomain as QuestionDomain))
    throw new DestinyValidationError(
      'ERR_QUESTION_DOMAIN_REQUIRED',
      'Phase 3 divination requires QuestionDomain.',
    );
  const steps: DagStepDefinition[] = [];
  if (systems.liuyao)
    steps.push(...liuyaoSteps(time, systems.liuyao, required(questionDomain), seed));
  if (systems.qimen) steps.push(qimenStep(time, systems.qimen, seed));
  if (systems.meihua) steps.push(meihuaStep(time, systems.meihua, seed));
  if (systems.cards) steps.push(cardsStep(time, systems.cards, seed));
  if (systems.almanac) steps.push(almanacStep(time, systems.almanac, seed));
  if (systems.fengshui) steps.push(fengshuiStep(time, systems.fengshui, seed));
  return steps;
}
export function executePhase3Dag(params: ExecutePhase3Params) {
  const time = isCanonicalTimeContext(params.time)
    ? params.time
    : resolveCanonicalTimeContext({
        ...params.time,
        ...(params.ruleProfile ? { ruleProfile: params.ruleProfile } : {}),
      });
  const base = params.ruleProfile ?? DEFAULT_ORTHODOX_PROFILE;
  const systems = resolveLegacyProfiles(params.systems, base.qimen);
  const profileId = `phase3:${base.profileId}:${hashCanonical(systems).slice(0, 16)}`;
  return executeDestinyDag({
    ...params,
    time,
    ruleProfile: { ...base, profileId },
    customSteps: [
      ...buildPhase3Steps(time, systems, params.questionDomain, params.seed),
      ...(params.customSteps ?? []),
    ],
  });
}

function liuyaoAssemblyStep(
  result: ReturnType<typeof evaluateLiuyao>,
  chart: GraphNode,
  lineNodes: readonly GraphNode[],
): DagStepDefinition {
  return step('liuyao', 'assembly', ['01_kernel_pillars_and_relations'], () => ({
    nodes: [chart, ...lineNodes],
    discreteTokens: [
      `liuyao:hex:${result.original.mask6}`,
      `liuyao:palace:${result.original.palaceTrigram.code}`,
    ],
  }));
}
