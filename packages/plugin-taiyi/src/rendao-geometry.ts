import { evaluateTaiyiGeometry } from './evaluator.js';
import type { TaiyiPositions } from './evaluator.js';
import type { arrangeRendaoSpirits } from './rendao-spirits.js';
export function evaluateRendaoGeometry(spirits: ReturnType<typeof arrangeRendaoSpirits>) {
  const p = spirits.placements;
  const coordinate = (branch: number) => ({ ring: branch, palace: null });
  const positions: TaiyiPositions = {
    taiyi: coordinate(p.xiaoyou),
    wenchang: coordinate(p.wenchang),
    shiji: coordinate(p.shiji),
    hostGeneral: coordinate(p.hostGeneral),
    hostDeputy: coordinate(p.hostDeputy),
    guestGeneral: coordinate(p.guestGeneral),
    guestDeputy: coordinate(p.guestDeputy),
  };
  const base = evaluateTaiyiGeometry(positions, 'rendao_698', 12);
  const fiveCountClosure = spirits.counts.host % 10 === 5 || spirits.counts.guest % 10 === 5;
  const extra = {
    ruleId: 'siguodu_rendao_five_count',
    family: 'siguodu',
    sourceSection: 'jicheng.698.ten_patterns.siguodu',
    status: 'classical_geometry' as const,
    school: 'rendao_698',
    interpretationNote: 'Recorded five-count closure',
    matched: fiveCountClosure,
    evidence: [
      { role: 'hostGeneral' as const, position: positions.hostGeneral },
      { role: 'guestGeneral' as const, position: positions.guestGeneral },
    ],
    countEvidence: spirits.counts,
  };
  return {
    ...base,
    audit: [...base.audit, extra],
    hits: [...base.hits, ...(fiveCountClosure ? [extra] : [])],
    fiveCountClosure,
    sourceSection: 'jicheng.698.ten_patterns',
  };
}
