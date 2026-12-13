import assert from 'node:assert/strict';
import console from 'node:console';
const api = {};
const exports = {
  'systems/bone-weight': ['evaluateBoneWeight'],
  'systems/kongming': ['evaluateKongming'],
  'systems/zhuge': ['evaluateZhuge'],
  'systems/temple-lots': ['evaluateTempleLots', 'createTempleLotsEngine'],
  kernel: ['createReplayRng', 'createSamplingRecorder', 'resolveCanonicalTimeContext'],
  'systems/cards': ['drawTarot', 'drawLenormand', 'drawJiaziOracle', 'drawRunes'],
  'systems/xiaoliuren': ['evaluateXiaoliuren'],
  'systems/jinkoujue': ['evaluateJinkoujue'],
  'systems/huangji-jingshi': ['evaluateHuangjiJingshi'],
  'systems/wuyun-liuqi': ['evaluateWuyunLiuqi'],
};
for (const [subpath, names] of Object.entries(exports)) {
  const module = await import(`destiny-core/${subpath}`);
  for (const name of names) {
    assert.equal(typeof module[name], 'function', `Missing public API: ${subpath}:${name}`);
    api[name] = module[name];
  }
}
const time = api.resolveCanonicalTimeContext({
  localIso: '2024-06-01T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31,
  longitudeDeg: 120,
});
const results = [
  api.drawTarot({ spread: 'decision', seed: 'public-api' }),
  api.drawLenormand({ spread: 'relationship', seed: 'public-api' }),
  api.drawJiaziOracle({ spread: 'three', seed: 'public-api' }),
  api.drawRunes({ spread: 'three', seed: 'public-api' }),
  api.evaluateXiaoliuren({ time, mode: 'time' }),
  api.evaluateJinkoujue({ time, mode: 'random', seed: 'public-api' }),
  api.evaluateHuangjiJingshi({ time, mode: 'date' }),
  api.evaluateWuyunLiuqi({ time }),
];
assert.equal(results.length, 8);
assert.ok(results.every((result) => result.ruleVersion && result.clauseKeys.length));
assert.equal(api.createReplayRng([0.5]).nextInt(1, 24), 13);
console.log('Public package exports: 10 subpaths, 16 functions; 8 native calculations passed.');
