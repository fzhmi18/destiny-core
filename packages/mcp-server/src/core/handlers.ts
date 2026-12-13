import { loadCases } from './cases.js';
import { evaluateNative, nativeLimitations } from './native.js';
import * as core from 'destiny-core';
import { liurenPlugin } from '@destiny-core/plugin-liuren';
import { qizhengPlugin } from '@destiny-core/plugin-qizheng';
import { taiyiPlugin } from '@destiny-core/plugin-taiyi';
import { createCanonZhLoader } from '@destiny-core/canon-zh';
import { createCanonEnLoader } from '@destiny-core/canon-en';
import { matchCasesByDiscreteTokens } from '@destiny-core/rag-cases';
import { schemas } from '../tools/schemas.js';
import type { ToolName } from '../tools/schemas.js';
import { GraphCache } from './contracts.js';
import type { Envelope } from './contracts.js';
const plugins = {
  bazi: core.baziPlugin,
  qizheng: qizhengPlugin,
  liuren: liurenPlugin,
  taiyi: taiyiPlugin,
};
export class ToolHandlers {
  readonly cache = new GraphCache();
  private synthesis: unknown;
  private graph: core.DestinyGraph | undefined;
  private currentGraph(): core.DestinyGraph | undefined {
    return this.graph;
  }
  private resolve(p: { graphHash?: string | undefined; natal?: unknown }): core.DestinyGraph {
    if (p.graphHash) return this.cache.get(p.graphHash);
    if (p.natal) return this.natal(p.natal);
    throw new core.DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Supply graphHash or natal input',
    );
  }
  private remember(graph: core.DestinyGraph): core.DestinyGraph {
    this.cache.put(graph);
    this.graph = graph;
    return graph;
  }
  handle(tool: ToolName, input: unknown): Envelope {
    this.graph = undefined;
    this.synthesis = undefined;
    try {
      const data = this.dispatch(tool, input);
      const graph = this.currentGraph();
      return {
        ok: true,
        tool,
        schemaVersion: '1.0',
        data: this.synthesis ? { graph: data, synthesis: this.synthesis } : data,
        observabilityLimitations: graph?.observabilityLimitations ?? nativeLimitations(data),
        warnings: [],
        ...(graph ? { graphHash: graph.graphHash, ruleProfile: graph.profileId } : {}),
      };
    } catch (error) {
      const code =
        error instanceof Error && 'code' in error && typeof error.code === 'string'
          ? error.code
          : 'ERR_INVALID_ARGUMENT';
      return {
        ok: false,
        tool,
        error: { code, message: error instanceof Error ? error.message : 'Tool execution failed' },
      };
    }
  }
  private dispatch(tool: ToolName, input: unknown): unknown {
    switch (tool) {
      case 'destiny_evaluate_native':
        return evaluateNative(input);
      case 'destiny_calculate_natal':
        return this.natal(input);
      case 'destiny_calculate_divination':
        return this.divination(input);
      case 'destiny_calculate_environment':
        return this.environment(input);
      case 'destiny_project_kline':
        return this.kline(input);
      case 'destiny_project_synastry': {
        const p = schemas[tool].parse(input);
        const graph = this.remember(this.resolve(p));
        return core.projectMultiSystemSynastry(graph, this.cache.get(p.otherGraphHash), p.scenario);
      }
      case 'destiny_advise_naming':
        return this.naming(input);
      case 'destiny_elect_auspicious':
        return this.election(input);
      case 'destiny_compare_rule_profiles': {
        const p = schemas[tool].parse(input);
        return core.compareRuleProfiles({
          timeInput: p.time,
          leftProfile: p.leftProfile as unknown as core.RuleProfile,
          rightProfile: p.rightProfile as unknown as core.RuleProfile,
        });
      }
      case 'destiny_master_workbench': {
        const p = schemas[tool].parse(input);
        const graph = this.remember(this.resolve(p));
        return core.projectMasterWorkbench({
          graph,
          include12ShichenRectification: p.include12ShichenRectification,
        });
      }
      default:
        return this.lookup(tool, input);
    }
  }
  private lookup(tool: ToolName, input: unknown): unknown {
    switch (tool) {
      case 'destiny_resolve_mansion27':
        return core.resolveMansion27ForBirth(
          core.resolveCanonicalTimeContext(schemas[tool].parse(input).time),
        );
      case 'destiny_evaluate_mansion27_relation': {
        const p = schemas[tool].parse(input);
        return core.evaluateMansion27Relation(p.left, p.right);
      }
      case 'destiny_bazhai_personal_directions': {
        const p = schemas[tool].parse(input);
        return core.evaluateBazhaiPersonalDirections({
          birthYear: p.birthYear,
          gender: p.gender,
          ...(p.ruleProfile ? { ruleProfile: p.ruleProfile } : {}),
        });
      }
      case 'destiny_lookup_canon': {
        const p = schemas[tool].parse(input);
        const loader = p.locale === 'zh' ? createCanonZhLoader() : createCanonEnLoader();
        return p.clauseKeys.map((key) => ({
          clauseKey: key,
          entry: loader.lookup(key as core.ClauseKey) ?? null,
        }));
      }
      case 'destiny_search_rag_cases': {
        const p = schemas[tool].parse(input);
        const graph = this.remember(this.resolve(p));
        return matchCasesByDiscreteTokens(graph.ragSignature.discreteTokens, loadCases()).slice(
          0,
          p.topK,
        );
      }
      case 'destiny_verify_ai_claims': {
        const p = schemas[tool].parse(input);
        const graph = this.remember(this.resolve(p));
        return core.verifyAiClaims(
          graph,
          p.text ?? (p.claims as unknown as core.StructuredAiClaim[]),
        );
      }
    }
  }
  private natal(input: unknown): core.DestinyGraph {
    const p = schemas.destiny_calculate_natal.parse(input);
    const time = core.resolveCanonicalTimeContext(p.time);
    const selected = p.systems.flatMap((s) =>
      s === 'bazi' || s === 'qizheng' ? [plugins[s] as core.AnyMetaphysicsPlugin] : [],
    );
    const customSteps = [
      ...(p.systems.includes('ziwei')
        ? core.buildZiweiSteps(time, p.gender, core.DEFAULT_ZIWEI_PROFILE)
        : []),
      ...(p.systems.includes('astrology')
        ? core.buildAstrologySteps(time, core.DEFAULT_ASTROLOGY_PROFILE)
        : []),
    ];
    const graph = core.executeDestinyDag({
      time,
      mode: p.mode,
      plugins: selected,
      customSteps,
      ...(p.ruleProfile ? { ruleProfile: p.ruleProfile as core.RuleProfile } : {}),
      ...(p.ruleOverlay ? { overlays: p.ruleOverlay.map(core.parseRuleOverlay) } : {}),
      systemInputs: { bazi: { gender: p.gender }, qizheng: { gender: p.gender } },
    });
    const synthesis =
      p.systems.length > 1
        ? core.synthesizeEvidence(
            p.systems.flatMap((id) => core.mapTaggedNodes(graph.nodes, id)),
            { asOfUtcMs: time.utcEpochMs, ianaTimeZone: time.ianaTimeZone },
          )
        : undefined;
    this.synthesis = synthesis;
    return this.remember(graph);
  }
  private divination(input: unknown) {
    const p = schemas.destiny_calculate_divination.parse(input);
    if (!p.castingInput && !p.seed) throw new Error('Supply castingInput or seed');
    if (p.system === 'liuren')
      return this.remember(
        core.executeDestinyDag({
          time: p.time,
          mode: p.mode,
          questionDomain: p.questionDomain,
          ...(p.seed ? { seed: p.seed } : {}),
          plugins: [liurenPlugin],
          systemInputs: { liuren: p.castingInput },
        }),
      );
    const key = p.system === 'tarot' || p.system === 'lenormand' ? 'cards' : p.system;
    const value =
      p.castingInput ??
      (key === 'cards'
        ? { spread: p.system === 'lenormand' ? 'lenormand_3' : 'timeline' }
        : { cast: { method: 'rng' } });
    return this.remember(
      core.executePhase3Dag({
        time: p.time,
        mode: p.mode,
        questionDomain: p.questionDomain,
        ...(p.seed ? { seed: p.seed } : {}),
        systems: { [key]: value },
      }),
    );
  }
  private environment(input: unknown) {
    const p = schemas.destiny_calculate_environment.parse(input);
    if (p.system === 'taiyi')
      return this.remember(
        core.executeDestinyDag({
          time: p.time,
          mode: p.mode,
          plugins: [taiyiPlugin],
          systemInputs: { taiyi: p.input },
        }),
      );
    return this.remember(
      core.executePhase3Dag({
        time: p.time,
        mode: p.mode,
        systems: { [p.system]: p.system === 'almanac' ? true : p.input },
      }),
    );
  }
  private kline(input: unknown) {
    const p = schemas.destiny_project_kline.parse(input);
    const graph = this.remember(this.resolve(p));
    if (!p.summaryOnly && !p.focusYears?.length)
      throw new Error('Detailed Kline requires focusYears (maximum 10).');
    const series = core.projectBaziKline(graph, { mode: p.mode });
    const bars = series.annualBars.filter(
      (b) => !p.focusYears || p.focusYears.includes(b.gregorianYear),
    );
    return {
      ...series,
      annualBars: p.summaryOnly
        ? bars.map(({ monthlyTrajectory: _monthly, provenance: _provenance, ...bar }) => bar)
        : bars,
    };
  }
  private naming(input: unknown) {
    const p = schemas.destiny_advise_naming.parse(input);
    const graph = this.remember(this.resolve(p));
    return p.kind === 'brand'
      ? core.evaluateBrandName(graph, { brandName: p.brandName ?? '' })
      : core.evaluatePersonalName(graph, {
          surname: p.surname ?? '',
          givenName: p.givenName ?? '',
        });
  }
  private election(input: unknown) {
    const p = schemas.destiny_elect_auspicious.parse(input);
    return core.projectAuspicious({
      activity: p.activity,
      candidates: p.candidates.map((t) => core.resolveCanonicalTimeContext(t)),
      participants: p.participantGraphHashes.map((hash, i) => ({
        participantId: String(i),
        graph: this.cache.get(hash),
      })),
      ...(p.medicalWindow ? { medicalWindow: p.medicalWindow } : {}),
    });
  }
}
