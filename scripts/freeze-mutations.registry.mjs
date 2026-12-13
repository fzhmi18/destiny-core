const core = (name) => `packages/destiny-core/tests/${name}.test.ts`;
export const FREEZE_MUTATIONS = [
  {
    id: 'M1',
    file: 'packages/destiny-core/src/kernel/astronomy-solar.ts',
    before: 'return diffHours * 3600;',
    after: 'return -diffHours * 3600;',
    tests: [core('kernel-invariants')],
  },
  {
    id: 'M2',
    file: 'packages/destiny-core/src/systems/bazi/registries/qiongtong-wood-fire.registry.ts',
    before: "makeQtEntry('jia', 'zi', 'extreme', ['ding', 'geng']",
    after: "makeQtEntry('jia', 'zi', 'extreme', ['gui', 'ren']",
    tests: [core('bazi-golden-200')],
  },
  {
    id: 'M3',
    file: 'packages/destiny-core/src/systems/ziwei/profile.ts',
    before: "庚: ['太阳', '武曲', '太阴', '天同']",
    after: "庚: ['太阳', '武曲', '天同', '太阴']",
    tests: [core('ziwei-golden-classical')],
  },
  {
    id: 'M4',
    file: 'packages/destiny-core/src/systems/astrology/adapter.ts',
    before: 'dayChart ? moon - sun : sun - moon',
    after: 'dayChart ? moon - sun : moon - sun',
    tests: [core('astrology-golden-classical'), core('astrology-phase2')],
  },
  {
    id: 'M5',
    file: 'packages/destiny-core/src/systems/liuyao/effects.ts',
    before: '  return effects;\n}',
    occurrence: 'last',
    after:
      "  effects.push(...effects.flatMap((effect) => lines.filter((line) => 'line:' + line.line !== effect.target).map((line) => ({ ...effect, target: 'line:' + line.line }))));\n  return effects;\n}",
    tests: [core('liuyao-phase3'), core('phase3-boundaries')],
  },
  {
    id: 'M6',
    file: 'packages/destiny-core/src/systems/qimen/engine.ts',
    before: "sign = dun === 'yang' ? 1 : -1",
    after: 'sign = 1',
    tests: [core('qimen-golden-classical')],
  },
  {
    id: 'M7',
    file: 'packages/destiny-core/src/systems/fengshui/pairs.ts',
    before: 'const polarity = pairPolarity(applicable, mountainTimely, waterTimely);',
    after: 'const polarity = pairPolarity(applicable, true, true);',
    tests: [core('fengshui-golden-classical'), core('fengshui-sprint-b')],
  },
  {
    id: 'M8a',
    file: 'packages/plugin-liuren/src/shehai.ts',
    before: 'Math.max(...ledger.map((c) => c.depth))',
    after: 'Math.min(...ledger.map((c) => c.depth))',
    tests: [
      'packages/plugin-liuren/tests/classical.test.ts',
      'packages/plugin-liuren/tests/rules.test.ts',
    ],
  },
  {
    id: 'M8b',
    file: 'packages/plugin-qizheng/src/astronomy.ts',
    before: '(((utcMs - anchor) / 86400000) * 360)',
    after: '(((utcMs - anchor) / 86400000) * 378)',
    tests: [
      'packages/plugin-qizheng/tests/astronomy.test.ts',
      'packages/plugin-qizheng/tests/sprint-b-defaults.test.ts',
    ],
  },
  {
    id: 'M8c',
    file: 'packages/plugin-taiyi/src/accumulation.ts',
    before:
      "return { dun: 'yin' as const, previousBoundaryUtcMs: summer, nextBoundaryUtcMs: winter };",
    after:
      "return { dun: 'yang' as const, previousBoundaryUtcMs: summer, nextBoundaryUtcMs: winter };",
    tests: ['packages/plugin-taiyi/tests/accumulation.test.ts'],
  },
];
