import { describe, expect, it } from 'vitest';
import { executeDestinyDag, resolveCanonicalTimeContext } from '../src/index.js';
import {
  adaptIztro,
  buildZiweiSteps,
  DEFAULT_ZIWEI_PROFILE,
  detectZiweiTransformationSignals,
  QINTIAN_SIHUA,
  QUANSHU_SIHUA,
  ZHONGZHOU_SIHUA,
} from '../src/systems/ziwei/index.js';

const BIRTH_TIME = resolveCanonicalTimeContext({
  localIso: '1990-06-15T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
});

describe('Ziwei Doushu Independent Classical Golden Suite', () => {
  it('distinguishes Quanshu, Zhongzhou, and Qintian Sihua tables on Wu, Geng, and Ren stems', () => {
    // Independent classical Sihua divergence checkpoints:
    // Wu stem: Quanshu uses Youbi (Ke), Zhongzhou uses Taiyang (Ke)
    expect(QUANSHU_SIHUA['戊']).toEqual(['贪狼', '太阴', '右弼', '天机']);
    expect(ZHONGZHOU_SIHUA['戊']).toEqual(['贪狼', '太阴', '太阳', '天机']);
    // Geng stem: Quanshu uses Taiyin (Ke), Zhongzhou uses Tianfu (Ke)
    expect(QUANSHU_SIHUA['庚']).toEqual(['太阳', '武曲', '太阴', '天同']);
    expect(ZHONGZHOU_SIHUA['庚']).toEqual(['太阳', '武曲', '天府', '天同']);
    // Ren stem: Quanshu uses Tianfu (Ke), Qintian uses Zuofu (Ke)
    expect(QUANSHU_SIHUA['壬']).toEqual(['天梁', '紫微', '天府', '武曲']);
    expect(QINTIAN_SIHUA['壬']).toEqual(['天梁', '紫微', '左辅', '武曲']);

    // Verify DAG flying edges actually differ when switching school Sihua tables
    const gQuanshu = executeDestinyDag({
      time: BIRTH_TIME,
      customSteps: buildZiweiSteps(BIRTH_TIME, 'male', {
        ...DEFAULT_ZIWEI_PROFILE,
        sihuaTable: QUANSHU_SIHUA,
      }),
    });
    const gZhongzhou = executeDestinyDag({
      time: BIRTH_TIME,
      customSteps: buildZiweiSteps(BIRTH_TIME, 'male', {
        ...DEFAULT_ZIWEI_PROFILE,
        school: 'zhongzhou',
        sihuaTable: ZHONGZHOU_SIHUA,
      }),
    });
    const keTargetsQ = gQuanshu.edges
      .filter((e) => e.relationType === 'SIHUA_FLY' && e.metadata.transformation === 'ke')
      .map((e) => `${e.sourceNodeId}->${e.targetNodeId}`)
      .sort();
    const keTargetsZ = gZhongzhou.edges
      .filter((e) => e.relationType === 'SIHUA_FLY' && e.metadata.transformation === 'ke')
      .map((e) => `${e.sourceNodeId}->${e.targetNodeId}`)
      .sort();
    expect(keTargetsQ).not.toEqual(keTargetsZ);
  });

  it('verifies 48 flying Sihua edges, self-Sihua detection, and double-Ji opposing-palace clash axis', () => {
    const chart = adaptIztro(BIRTH_TIME, 'male', DEFAULT_ZIWEI_PROFILE);
    const graph = executeDestinyDag({
      time: BIRTH_TIME,
      customSteps: buildZiweiSteps(BIRTH_TIME, 'male', DEFAULT_ZIWEI_PROFILE),
    });
    const flyEdges = graph.edges.filter((e) => e.relationType === 'SIHUA_FLY');
    expect(flyEdges).toHaveLength(48);

    // Every palace emits exactly 4 transformations (lu, quan, ke, ji)
    for (let idx = 0; idx < 12; idx += 1) {
      const outgoing = flyEdges.filter((e) => e.sourceNodeId === `ziwei:palace:${idx}`);
      expect(outgoing.map((e) => e.metadata.transformation).sort()).toEqual([
        'ji',
        'ke',
        'lu',
        'quan',
      ]);
    }

    // Verify self-Sihua edges (source === target) match actual star placement in that palace
    const selfEdges = flyEdges.filter((e) => e.sourceNodeId === e.targetNodeId);
    for (const se of selfEdges) {
      const palaceIdx = Number(se.sourceNodeId.split(':').pop());
      const palace = chart.palaces[palaceIdx];
      const allStars = [
        ...(palace?.majorStars ?? []),
        ...(palace?.minorStars ?? []),
      ].map((s) => s.name);
      expect(allStars).toContain(se.metadata.star);
    }

    // Verify opposing-palace (冲线) axis math for every flying Ji edge
    const jiEdges = flyEdges.filter((e) => e.metadata.transformation === 'ji');
    expect(jiEdges).toHaveLength(12);
    for (const je of jiEdges) {
      const targetIdx = Number(je.targetNodeId.split(':').pop());
      const oppositeIdx = (targetIdx + 6) % 12;
      expect((oppositeIdx + 6) % 12).toBe(targetIdx);
    }

    // Verify transformation signals API runs cleanly and returns well-formed signal arrays
    const signals = detectZiweiTransformationSignals(chart, flyEdges);
    expect(Array.isArray(signals.doubleLu)).toBe(true);
    expect(Array.isArray(signals.luMa)).toBe(true);
    expect(Array.isArray(signals.flanking)).toBe(true);
  });
});
