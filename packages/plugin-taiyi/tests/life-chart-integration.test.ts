import { expect, it } from 'vitest';
import { executeDestinyDag, runInvariantChecks } from 'destiny-core';
import { taiyiPlugin } from '../src/plugin.js';
const time = {
  localIso: '2024-08-12T10:30:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
};
it('rejects a natal request without explicit classical gender instead of returning an annual substitute', () => {
  expect(() =>
    executeDestinyDag({
      time,
      plugins: [taiyiPlugin],
      systemOptions: { taiyi: { calcMode: 'life_chart' } },
    }),
  ).toThrow('Life chart requires explicit gender');
});
it.each(['male', 'female'] as const)(
  'mounts all sixteen natal placements and Bailiu with replay for %s',
  (gender) => {
    const graph = executeDestinyDag({
      time,
      plugins: [taiyiPlugin],
      systemInputs: { taiyi: { gender } },
      systemOptions: { taiyi: { calcMode: 'life_chart' } },
    });
    const life = graph.nodes.find((n) => n.nodeId === 'taiyi:TY1')?.payload.lifeChart as {
      deityPlacements: { deity: string; groundBranch: number }[];
      bailiu: { major: unknown[] };
    };
    expect(life.deityPlacements).toHaveLength(16);
    expect(new Set(life.deityPlacements.map((p) => p.deity)).size).toBe(16);
    expect(life.deityPlacements.every((p) => p.groundBranch >= 0 && p.groundBranch < 12)).toBe(
      true,
    );
    expect(life.bailiu.major).toHaveLength(12);
    expect(runInvariantChecks(graph, { plugins: [taiyiPlugin] }).violations).toEqual([]);
  },
);
