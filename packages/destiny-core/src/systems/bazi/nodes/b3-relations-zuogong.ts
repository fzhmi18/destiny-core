import {
  classifyPositionalDistance,
  detectBranchPairXing,
  evaluatePillarRelations,
  getBranchMeta,
  getStemMeta,
  isBranchLiuchong,
  WUXING_ORDER,
  type PositionedPillarSlot,
  type Wuxing,
} from '../../../primitives/index.js';
import { VAULT_BRANCH_ELEMENT } from '../registries/siling.registry.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B3RelationEdgeDetail,
  B3RelationsZuogongPayload,
  BaziPillarSlot,
  NatalPillarDetail,
  VaultStateEntry,
  VaultStatus,
  ZuogongPath,
} from '../types.js';

const SLOT_ORDER: readonly BaziPillarSlot[] = ['year', 'month', 'day', 'hour'];

function slotToCamp(slot: BaziPillarSlot): 'HOST' | 'GUEST' {
  return slot === 'day' || slot === 'hour' ? 'HOST' : 'GUEST';
}

function parseSlotFromId(slotId: string): BaziPillarSlot {
  const part = slotId.split(':').pop() ?? 'day';
  return (SLOT_ORDER.includes(part as BaziPillarSlot) ? part : 'day') as BaziPillarSlot;
}

function resolveVaultStatus(
  clashCount: number,
  punishCount: number,
  hasRumu: boolean,
): VaultStatus {
  if (clashCount >= 2 || (clashCount >= 1 && punishCount >= 1)) {
    return 'DAMAGED';
  }
  if (clashCount === 1) {
    return 'OPENED_BY_CLASH';
  }
  if (punishCount >= 1) {
    return 'OPENED_BY_PUNISH';
  }
  return hasRumu ? 'ENTERING_TOMB' : 'CLOSED';
}

function inspectSingleVault(
  v: { readonly slot: BaziPillarSlot; readonly pos: number; readonly pillar: NatalPillarDetail },
  activeSlots: readonly {
    readonly slot: BaziPillarSlot;
    readonly pos: number;
    readonly pillar: NatalPillarDetail;
  }[],
  storedWuxing: Wuxing,
): { readonly vault: VaultStateEntry; readonly rumu: readonly B3RelationEdgeDetail[] } {
  let clashCount = 0;
  let punishCount = 0;
  let triggerSlot: BaziPillarSlot | undefined;
  const rumu: B3RelationEdgeDetail[] = [];
  const vBranch = v.pillar.indices.branchIndex;

  for (const other of activeSlots) {
    if (other.slot === v.slot) {
      continue;
    }
    const oBranch = other.pillar.indices.branchIndex;
    if (isBranchLiuchong(vBranch, oBranch)) {
      clashCount += 1;
      triggerSlot = triggerSlot ?? other.slot;
    } else if (detectBranchPairXing(vBranch, oBranch) !== null) {
      punishCount += 1;
      triggerSlot = triggerSlot ?? other.slot;
    }
    if (getBranchMeta(oBranch).wuxing === storedWuxing) {
      rumu.push({
        edgeId: `bazi:rel:branch_rumu:${other.slot}+${v.slot}`,
        relationType: 'BRANCH_RUMU',
        participantSlots: [other.slot, v.slot],
        distance: classifyPositionalDistance(other.pos, v.pos),
        state: clashCount > 0 ? 'BLOCKED' : 'ACTIVE',
        targetWuxing: storedWuxing,
        transformationMet: false,
      });
    }
  }

  return {
    vault: {
      slot: v.slot,
      branchIndex: vBranch,
      branchCode: v.pillar.branchCode,
      storedWuxing,
      status: resolveVaultStatus(clashCount, punishCount, rumu.length > 0),
      ...(triggerSlot !== undefined ? { triggerSlot } : {}),
    },
    rumu,
  };
}

function collectVaultsAndRumuEdges(b1: B1NatalChartPayload): {
  readonly vaults: readonly VaultStateEntry[];
  readonly rumuEdges: readonly B3RelationEdgeDetail[];
} {
  const activeSlots = SLOT_ORDER.flatMap((slot) => {
    const p = b1.pillars[slot];
    return p ? [{ slot, pos: SLOT_ORDER.indexOf(slot), pillar: p }] : [];
  });
  const vaults: VaultStateEntry[] = [];
  const rumuEdges: B3RelationEdgeDetail[] = [];

  for (const v of activeSlots) {
    const storedWuxing = VAULT_BRANCH_ELEMENT[v.pillar.indices.branchIndex];
    if (storedWuxing) {
      const res = inspectSingleVault(v, activeSlots, storedWuxing);
      vaults.push(res.vault);
      rumuEdges.push(...res.rumu);
    }
  }
  return { vaults, rumuEdges };
}

function findSlotWithGods(
  b2: B2ShishenSilingPayload,
  gods: readonly string[],
): BaziPillarSlot | undefined {
  return SLOT_ORDER.find((s) => {
    const info = b2.pillarShishen[s];
    if (!info) {
      return false;
    }
    const stemHit = info.stemShishen !== 'day_master' && gods.includes(info.stemShishen);
    return (
      stemHit || info.hiddenStems.some((h) => h.role === 'primary' && gods.includes(h.shishen))
    );
  });
}

const SHISHEN_PAIR_ZUOGONG_RULES: readonly {
  readonly prefix: string;
  readonly mode: ZuogongPath['mode'];
  readonly actorGods: readonly string[];
  readonly targetGods: readonly string[];
  readonly hostEff: number;
  readonly guestEff: number;
  readonly clauseKey: ZuogongPath['clauseKey'];
}[] = [
  {
    prefix: 'shishen_qisha',
    mode: 'shishen_controls_qisha',
    actorGods: ['shishen'],
    targetGods: ['qisha'],
    hostEff: 0.9,
    guestEff: 0.72,
    clauseKey: 'bazi:zuogong.shishen_controls_qisha',
  },
  {
    prefix: 'shishang_cai',
    mode: 'shangguan_generates_wealth',
    actorGods: ['shangguan', 'shishen'],
    targetGods: ['zhengcai', 'piancai'],
    hostEff: 0.88,
    guestEff: 0.75,
    clauseKey: 'bazi:zuogong.shangguan_generates_wealth',
  },
  {
    prefix: 'guan_yin',
    mode: 'official_generates_seal',
    actorGods: ['zhengguan'],
    targetGods: ['zhengyin', 'pianyin'],
    hostEff: 0.86,
    guestEff: 0.86,
    clauseKey: 'bazi:zuogong.official_generates_seal',
  },
  {
    prefix: 'sha_yin',
    mode: 'seal_transforms_killings',
    actorGods: ['zhengyin', 'pianyin'],
    targetGods: ['qisha'],
    hostEff: 0.85,
    guestEff: 0.85,
    clauseKey: 'bazi:zuogong.seal_transforms_killings',
  },
];

function collectShishenZuogongPaths(b2: B2ShishenSilingPayload): ZuogongPath[] {
  const paths: ZuogongPath[] = [];
  for (const rule of SHISHEN_PAIR_ZUOGONG_RULES) {
    const actor = findSlotWithGods(b2, rule.actorGods);
    const target = findSlotWithGods(b2, rule.targetGods);
    if (actor && target) {
      paths.push({
        pathId: `zg:${rule.prefix}:${actor}->${target}`,
        mode: rule.mode,
        actorSlot: actor,
        targetSlot: target,
        actorCamp: slotToCamp(actor),
        targetCamp: slotToCamp(target),
        efficiency: slotToCamp(actor) === 'HOST' ? rule.hostEff : rule.guestEff,
        clauseKey: rule.clauseKey,
      });
    }
  }

  const luRen = findSlotWithGods(b2, ['bijian', 'jiecai']);
  const cai = findSlotWithGods(b2, ['zhengcai', 'piancai']);
  const hasOutput = Boolean(findSlotWithGods(b2, ['shishen', 'shangguan']));
  if (luRen && cai && !hasOutput && slotToCamp(luRen) === 'HOST') {
    paths.push({
      pathId: `zg:luren_cai:${luRen}->${cai}`,
      mode: 'lu_ren_captures_wealth',
      actorSlot: luRen,
      targetSlot: cai,
      actorCamp: 'HOST',
      targetCamp: slotToCamp(cai),
      efficiency: 0.68,
      clauseKey: 'bazi:zuogong.lu_ren_captures_wealth',
    });
  }
  return paths;
}

function resolveMainSlotGod(b2: B2ShishenSilingPayload, slot: BaziPillarSlot): string {
  const info = b2.pillarShishen[slot];
  if (!info) return '';
  if (info.stemShishen !== 'day_master') return info.stemShishen;
  const firstHidden = info.hiddenStems[0];
  return firstHidden ? firstHidden.shishen : '';
}

function collectComboCapturePaths(
  b2: B2ShishenSilingPayload,
  relations: readonly B3RelationEdgeDetail[],
): ZuogongPath[] {
  const targetGods = new Set(['zhengcai', 'piancai', 'zhengguan', 'qisha']);
  const comboTypes = new Set(['STEM_WUHE', 'BRANCH_LIUHE']);
  const paths: ZuogongPath[] = [];

  for (const rel of relations) {
    if (
      !comboTypes.has(rel.relationType) ||
      rel.state === 'BLOCKED' ||
      rel.participantSlots.length !== 2
    ) {
      continue;
    }
    const [sA, sB] = rel.participantSlots as readonly [BaziPillarSlot, BaziPillarSlot];
    if (slotToCamp(sA) === slotToCamp(sB)) {
      continue;
    }
    const hostSlot = slotToCamp(sA) === 'HOST' ? sA : sB;
    const guestSlot = hostSlot === sA ? sB : sA;
    if (targetGods.has(resolveMainSlotGod(b2, guestSlot))) {
      paths.push({
        pathId: `zg:capture:${rel.relationType.toLowerCase()}:${hostSlot}->${guestSlot}`,
        mode: 'combination_captures_guest',
        actorSlot: hostSlot,
        targetSlot: guestSlot,
        actorCamp: 'HOST',
        targetCamp: 'GUEST',
        efficiency: rel.distance === 'ADJACENT' ? 0.87 : 0.64,
        clauseKey: 'bazi:zuogong.combination_captures_guest',
      });
    }
  }
  return paths;
}

function collectZuogongPaths(
  b2: B2ShishenSilingPayload,
  relations: readonly B3RelationEdgeDetail[],
  vaults: readonly VaultStateEntry[],
): readonly ZuogongPath[] {
  const paths = collectShishenZuogongPaths(b2);
  for (const v of vaults) {
    const opened = v.status === 'OPENED_BY_CLASH' || v.status === 'OPENED_BY_PUNISH';
    if (opened && v.triggerSlot) {
      paths.push({
        pathId: `zg:vault_open:${v.triggerSlot}->${v.slot}`,
        mode: 'clash_opens_vault',
        actorSlot: v.triggerSlot,
        targetSlot: v.slot,
        actorCamp: slotToCamp(v.triggerSlot),
        targetCamp: slotToCamp(v.slot),
        efficiency: slotToCamp(v.triggerSlot) === 'HOST' ? 0.92 : 0.74,
        clauseKey: 'bazi:zuogong.clash_opens_vault',
      });
    }
  }
  paths.push(...collectComboCapturePaths(b2, relations));
  return paths;
}

const HARMONY_TYPES = new Set(['BRANCH_SANHE', 'BRANCH_SANHUI', 'BRANCH_LIUHE', 'BRANCH_BANSANHE']);

function computeHarmonyBoostAmount(r: B3RelationEdgeDetail): number {
  if (!HARMONY_TYPES.has(r.relationType)) {
    return 0;
  }
  if (r.state === 'TRANSFORMED') {
    return r.participantSlots.length === 3 ? 10 : 5.5;
  }
  return r.state === 'ACTIVE' ? 3.0 : 0;
}

export function evaluateB3RelationsZuogong(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
}): B3RelationsZuogongPayload {
  const { b1, b2 } = params;
  const slots: PositionedPillarSlot[] = SLOT_ORDER.flatMap((slot, idx) => {
    const p = b1.pillars[slot];
    return p
      ? [
          {
            slotId: `bazi:slot:${slot}`,
            positionIndex: idx,
            stemIndex: p.indices.stemIndex,
            branchIndex: p.indices.branchIndex,
          },
        ]
      : [];
  });

  const rawEvaluated = evaluatePillarRelations({
    slots,
    monthBranchIndex: b1.pillars.month.indices.branchIndex,
  });

  const mapped: B3RelationEdgeDetail[] = rawEvaluated.map((e) => ({
    edgeId: `bazi:${e.edgeId}`,
    relationType: e.relationType,
    participantSlots: e.participantSlotIds.map(parseSlotFromId),
    distance: e.distance,
    state: e.state,
    ...(e.targetWuxing !== undefined ? { targetWuxing: e.targetWuxing } : {}),
    transformationMet: e.state === 'TRANSFORMED',
    ...(e.subKind !== undefined ? { subKind: e.subKind } : {}),
  }));

  const { vaults, rumuEdges } = collectVaultsAndRumuEdges(b1);
  const relations = [...mapped, ...rumuEdges];

  const effectiveStemWuxing: Record<BaziPillarSlot, Wuxing | null> = {
    year: getStemMeta(b1.pillars.year.indices.stemIndex).wuxing,
    month: getStemMeta(b1.pillars.month.indices.stemIndex).wuxing,
    day: getStemMeta(b1.pillars.day.indices.stemIndex).wuxing,
    hour: b1.pillars.hour ? getStemMeta(b1.pillars.hour.indices.stemIndex).wuxing : null,
  };
  const branchHarmonyBoosts = Object.fromEntries(WUXING_ORDER.map((w) => [w, 0])) as Record<
    Wuxing,
    number
  >;

  for (const r of relations) {
    if (!r.targetWuxing) {
      continue;
    }
    if (r.relationType === 'STEM_WUHE' && r.transformationMet) {
      for (const s of r.participantSlots) {
        if (s !== 'day') {
          effectiveStemWuxing[s] = r.targetWuxing;
        }
      }
    }
    const boost = computeHarmonyBoostAmount(r);
    if (boost > 0) {
      branchHarmonyBoosts[r.targetWuxing] = Number(
        (branchHarmonyBoosts[r.targetWuxing] + boost).toFixed(4),
      );
    }
  }

  return {
    relations,
    effectiveStemWuxing,
    branchHarmonyBoosts,
    vaults,
    zuogongPaths: collectZuogongPaths(b2, relations, vaults),
  };
}
