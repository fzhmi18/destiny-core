import { describe, expect, it } from 'vitest';
import {
  executePhase2Dag,
  runInvariantChecks,
  verifyAiClaims,
  computeDestinyGraphHash,
  packEvidence,
  applyRuleOverlay,
  diffDestinyGraphs,
  projectMasterWorkbench,
  DEFAULT_ASTROLOGY_PROFILE,
  DEFAULT_ZIWEI_PROFILE,
  ZHONGZHOU_SIHUA,
  computeAstrologyChart,
  searchPlanetTransits,
  lillyDignityScore,
} from '../src/index.js';
const time = {
  localIso: '1990-06-15T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.2,
  longitudeDeg: 121.5,
};
describe('Phase 2 integrated graph', () => {
  it('combines three systems with invariant-safe evidence and fact checks', () => {
    const graph = executePhase2Dag({ time, gender: 'male' });
    expect(graph.activeSystems).toEqual(['astrology', 'bazi', 'ziwei']);
    expect(runInvariantChecks(graph).violations).toEqual([]);
    expect(computeDestinyGraphHash(graph)).toBe(graph.graphHash);
    const sun = graph.nodes.find((n) => n.nodeId === 'astrology:body:sun');
    expect(
      verifyAiClaims(graph, `node[astrology:body:sun].sign = ${String(sun?.payload.sign)}`)[0]
        ?.verified,
    ).toBe(true);
    expect(
      verifyAiClaims(graph, '太阳在双子座。太阳在白羊座。这个人将成为亿万富翁。').map(
        (r) => r.verified,
      ),
    ).toEqual([true, false, false]);
    const evidence = packEvidence(graph, ['astrology:a4:scores']);
    expect(evidence.nodes.some((n) => n.nodeId === 'kernel:time:canonical')).toBe(true);
    const overlay = applyRuleOverlay(graph, {
      overlayId: 'empty',
      lineageName: 'test',
      version: '1',
      rules: [],
    });
    expect(overlay.query({ kind: 'has_node', nodeId: 'astrology:body:sun' }).matched).toBe(true);
    const alt = executePhase2Dag({
      time,
      gender: 'male',
      ziweiProfile: { ...DEFAULT_ZIWEI_PROFILE, school: 'zhongzhou', sihuaTable: ZHONGZHOU_SIHUA },
      astrologyProfile: {
        ...DEFAULT_ASTROLOGY_PROFILE,
        school: 'traditional_hellenistic',
        orbMode: 'moiety',
      },
    });
    const diff = diffDestinyGraphs(graph, alt);
    expect(diff.identical).toBe(false);
    expect(
      diff.changedEdges.length + diff.addedEdgeIds.length + diff.removedEdgeIds.length,
    ).toBeGreaterThan(0);
    const workbench = projectMasterWorkbench({ graph, comparisonGraphs: [alt] });
    expect(workbench.schoolDiffs).toHaveLength(1);
    expect(workbench.ziweiInspection?.length).toBeGreaterThan(14);
    expect(workbench.astrologyInspection?.length).toBeGreaterThan(14);
  });
  it('finds an actual direct-retrograde-direct Saturn transit cycle', () => {
    const chart = computeAstrologyChart(Date.UTC(2000, 0, 1, 12), 31, 121);
    const hits = searchPlanetTransits(
      chart,
      'saturn',
      335,
      0,
      Date.UTC(2023, 0, 1),
      Date.UTC(2024, 5, 1),
    );
    expect(hits).toHaveLength(3);
    expect(hits.map((h) => h.direction)).toEqual(['direct', 'retrograde', 'direct']);
    expect(hits.every((h) => h.errorDegrees < 1 / 3600)).toBe(true);
  });
  it('scores Lilly triplicity and bounds rather than library defaults', () => {
    expect(lillyDignityScore('sun', 15, true).contributions).toMatchObject({
      exaltation: 4,
      triplicity: 3,
    });
    expect(lillyDignityScore('sun', 15, false).contributions.triplicity).toBe(0);
    expect(lillyDignityScore('mars', 100, true).contributions.triplicity).toBe(3);
    expect(lillyDignityScore('venus', 13, true).contributions.term).toBe(2);
    expect(lillyDignityScore('venus', 14, true).contributions.term).toBe(0);
    expect(lillyDignityScore('sun', 190, true).contributions.fall).toBe(-4);
    expect(lillyDignityScore('venus', 0, true).contributions.detriment).toBe(-5);
  });
});
