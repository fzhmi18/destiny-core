import type { IztroChart } from './adapter.js';
import type { GraphEdge } from '../../graph/types.js';

export function detectZiweiTransformationSignals(chart: IztroChart, fly: readonly GraphEdge[]) {
  const lu = fly.filter(
    (e) => e.metadata.transformation === 'lu' && e.sourceNodeId !== e.targetNodeId,
  );
  const doubleLu = lu.flatMap((a) =>
    lu
      .filter(
        (b) =>
          a.sourceNodeId === b.targetNodeId &&
          a.targetNodeId === b.sourceNodeId &&
          a.edgeId < b.edgeId,
      )
      .map((b) => ({ code: 'double_lu_exchange', edgeIds: [a.edgeId, b.edgeId] })),
  );
  const starPalaces = (name: string) =>
    chart.palaces.filter((p) =>
      [...p.majorStars, ...p.minorStars, ...p.adjectiveStars].some((s) => s.name === name),
    );
  const luMa = starPalaces('禄存').flatMap((luPalace) =>
    starPalaces('天马')
      .filter((ma) => [0, 4, 6, 8].includes((ma.index - luPalace.index + 12) % 12))
      .map((ma) => ({ code: 'lu_ma_interaction', palaceIndices: [luPalace.index, ma.index] })),
  );
  const flanking = chart.palaces.flatMap((p) => {
    const ji = [...p.majorStars, ...p.minorStars]
      .filter((s) => s.mutagen === '忌')
      .map((s) => String(s.name));
    if (!ji.length) return [];
    const left = chart.palaces[(p.index + 11) % 12],
      right = chart.palaces[(p.index + 1) % 12];
    const has = (palace: typeof left, name: string) =>
      [...(palace?.majorStars ?? []), ...(palace?.minorStars ?? [])].some((s) => s.name === name);
    return [
      ['擎羊', '陀罗'],
      ['火星', '铃星'],
      ['地空', '地劫'],
    ]
      .filter(
        ([a, b]) =>
          (has(left, a as string) && has(right, b as string)) ||
          (has(left, b as string) && has(right, a as string)),
      )
      .map((pair) => ({
        code: 'malefics_flank_natal_ji',
        palaceIndex: p.index,
        pair,
        jiStars: ji,
      }));
  });
  return { doubleLu, luMa, flanking };
}
