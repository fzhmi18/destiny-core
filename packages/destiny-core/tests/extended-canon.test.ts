import { expect, it } from 'vitest';
import { createCanonEnLoader } from '../../canon-en/src/index.js';
import { createCanonZhLoader } from '../../canon-zh/src/index.js';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
import {
  drawTarot,
  drawLenormand,
  drawJiaziOracle,
  drawRunes,
  TAROT_SPREAD_ROLES,
  LENORMAND_SPREAD_ROLES,
} from '../src/systems/cards/index.js';
import { evaluateXiaoliuren } from '../src/systems/xiaoliuren/index.js';
import { evaluateJinkoujue } from '../src/systems/jinkoujue/index.js';
import { evaluateHuangjiJingshi } from '../src/systems/huangji-jingshi/index.js';
import { evaluateWuyunLiuqi } from '../src/systems/wuyun-liuqi/index.js';
import type { ClauseKey } from '../src/types/index.js';
const en = createCanonEnLoader(),
  zh = createCanonZhLoader();
function check(value: unknown): void {
  if (value === null || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (/clauseKeys?$|alternativeEffectSummaryKey$/u.test(key)) {
      for (const clause of Array.isArray(child) ? child : [child]) {
        expect(en.lookup(clause as ClauseKey), clause).toBeDefined();
        expect(zh.lookup(clause as ClauseKey), clause).toBeDefined();
      }
    } else check(child);
  }
}
it('resolves every card ID, spread and emitted classical clause in both languages', () => {
  for (const spread of Object.keys(TAROT_SPREAD_ROLES) as (keyof typeof TAROT_SPREAD_ROLES)[])
    check(drawTarot({ spread, seed: 'canon' }));
  for (const spread of Object.keys(
    LENORMAND_SPREAD_ROLES,
  ) as (keyof typeof LENORMAND_SPREAD_ROLES)[])
    check(drawLenormand({ spread, seed: 'canon' }));
  for (let id = 1; id <= 78; id++)
    check(drawTarot({ spread: 'single', manualCards: [{ id, reversed: false }] }));
  for (let id = 1; id <= 36; id++) check(drawLenormand({ spread: 'single', manualCardIds: [id] }));
  for (let id = 1; id <= 60; id++)
    check(drawJiaziOracle({ spread: 'single', manualCardIds: [id] }));
  for (let id = 1; id <= 24; id++) check(drawRunes({ spread: 'single', manualCardIds: [id] }));
  const time = resolveCanonicalTimeContext({
    localIso: '2024-06-01T12:00:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31,
    longitudeDeg: 120,
  });
  for (let n = 1; n <= 9; n++)
    check(evaluateXiaoliuren({ time, mode: 'numbers', numbers: [n, 1, 1], rule: 'nine_palaces' }));
  for (let branch = 0; branch < 12; branch++)
    check(evaluateJinkoujue({ time, mode: 'branch', branch }));
  check(evaluateHuangjiJingshi({ time, mode: 'date' }));
  check(evaluateWuyunLiuqi({ time }));
});
it('keeps all new entries bilingual and independently English without fallback', () => {
  const keys = en
    .keys()
    .filter((key) =>
      /^(cards:(tarot|lenormand|jiazi_oracle|runes|extended)|xiaoliuren:|jinkoujue:|huangji:|wuyun:)/u.test(
        key,
      ),
    );
  expect(keys.length).toBeGreaterThan(300);
  for (const key of keys) {
    const english = en.lookup(key);
    expect(zh.lookup(key)).toBeDefined();
    expect(JSON.stringify(english)).not.toMatch(/\p{Script=Han}/u);
    expect(english?.licenseBasis).toBe('original_synthesis');
  }
});
