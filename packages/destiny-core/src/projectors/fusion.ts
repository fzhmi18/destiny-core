import { DestinyValidationError } from '../types/errors.js';
import type { DestinyGraph } from '../graph/types.js';
import { packEvidence } from '../verifier/evidence.js';
import type { SynthesisRelation } from '../synthesis/evidence.js';
import { getWuxingInteraction } from '../primitives/index.js';
import type { B2ShishenSilingPayload, B3RelationsZuogongPayload } from '../systems/bazi/types.js';

export interface WealthAllocationInput {
  readonly stageId: string;
  readonly amountMinorUnits: number;
  readonly externalFlowMinorUnits?: number;
  readonly allocations: readonly { readonly bucket: string; readonly amountMinorUnits: number }[];
  readonly baziEvidenceIds: readonly string[];
  readonly ziweiEvidenceIds: readonly string[];
}
/** Monetary amounts are caller-supplied; graph symbolism cannot determine money. */
export function projectFusedWealth(graph: DestinyGraph, stages: readonly WealthAllocationInput[]) {
  if (new Set(stages.map((s) => s.stageId)).size !== stages.length)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Duplicate wealth stage ID.');
  const financialState = extractFinancialState(graph);
  return stages.map((stage, index) => {
    const values = [stage.amountMinorUnits, ...stage.allocations.map((a) => a.amountMinorUnits)];
    if (values.some((v) => !Number.isSafeInteger(v) || v < 0))
      throw new DestinyValidationError(
        'ERR_OUT_OF_RANGE',
        'Money must be nonnegative safe integer minor units.',
      );
    const total = stage.allocations.reduce((sum, a) => sum + a.amountMinorUnits, 0);
    if (total !== stage.amountMinorUnits)
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        `Wealth amount not conserved: ${stage.stageId}`,
      );
    const flow = stage.externalFlowMinorUnits ?? 0;
    if (!Number.isSafeInteger(flow))
      throw new DestinyValidationError(
        'ERR_OUT_OF_RANGE',
        'External flow must use safe integer minor units.',
      );
    if (index > 0 && (stages[index - 1]?.amountMinorUnits ?? 0) + flow !== stage.amountMinorUnits)
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        'Unexplained money creation or loss between stages.',
      );
    for (const [system, ids] of [
      ['bazi', stage.baziEvidenceIds],
      ['ziwei', stage.ziweiEvidenceIds],
    ] as const) {
      if (
        !ids.length ||
        ids.some((id) => graph.nodes.find((n) => n.nodeId === id)?.systemId !== system)
      )
        throw new DestinyValidationError(
          'ERR_MISSING_EVIDENCE',
          `Missing ${system} wealth provenance.`,
        );
    }
    return {
      ...stage,
      financialState,
      evidence: packEvidence(graph, [
        ...stage.baziEvidenceIds,
        ...stage.ziweiEvidenceIds,
        ...financialState.evidenceNodeIds,
      ]),
    };
  });
}
function extractFinancialState(graph: DestinyGraph) {
  const b2 = graph.nodes.find((n) => n.nodeId === 'bazi:b2:shishen_siling')?.payload as unknown as
    B2ShishenSilingPayload | undefined;
  const b3 = graph.nodes.find((n) => n.nodeId === 'bazi:b3:relations_zuogong')
    ?.payload as unknown as B3RelationsZuogongPayload | undefined;
  const palaces = graph.nodes.filter(
    (n) => n.kind === 'ziwei_palace' && ['财帛', '田宅'].includes(String(n.payload.name)),
  );
  if (!b2 || !b3 || palaces.length !== 2)
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Fused wealth requires Bazi vaults and both Ziwei financial palaces.',
    );
  return {
    wealthVaults: b3.vaults.filter(
      (v) => getWuxingInteraction(b2.dayMasterWuxing, v.storedWuxing) === 'controls',
    ),
    ziweiFinancialPalaces: palaces.map((n) => n.payload),
    evidenceNodeIds: [
      'bazi:b2:shishen_siling',
      'bazi:b3:relations_zuogong',
      ...palaces.map((n) => n.nodeId),
    ],
  };
}
export function projectCrossSystemSynastry(
  a: DestinyGraph,
  b: DestinyGraph,
  relations: readonly SynthesisRelation[],
) {
  return {
    leftGraphHash: a.graphHash,
    rightGraphHash: b.graphHash,
    commonSystems: a.activeSystems.filter((system) => b.activeSystems.includes(system)),
    relations: [...relations],
    conflicts: relations.filter((r) => r.relationType === 'CONFLICTS_WITH'),
    confidence: 'heuristic' as const,
  };
}
export const WealthProjector = { project: projectFusedWealth } as const;
