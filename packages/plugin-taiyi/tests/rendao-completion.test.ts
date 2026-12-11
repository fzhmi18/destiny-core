import { expect, it } from 'vitest';
import { arrangeRendaoSpirits } from '../src/rendao-spirits.js';
import { computeBailiu } from '../src/bailiu.js';

it('reproduces the original 57-count examples including Feifu and the natal center lodging', () => {
  const s = arrangeRendaoSpirits(57);
  expect(s.placements).toMatchObject({
    xiaoyou: 2,
    wenchang: 10,
    jishen: 6,
    shiji: 5,
    hostGeneral: 11,
    guestGeneral: 10,
    guestDeputy: 4,
    sishen: 8,
    feifu: 7,
    tianyi: 1,
    diyi: 2,
  });
  expect(s.counts).toMatchObject({ host: 10, guest: 25 });
});
it('uses the printed 188/44/8 example for foundations and Wufu', () => {
  expect(arrangeRendaoSpirits(188).placements).toMatchObject({
    wufu: 8,
    junji: 4,
    chenji: 0,
    minji: 5,
  });
});
it('executes the explicit Bailiu general rule while retaining the contradictory printed example', () => {
  // Xinwei day 7; Gengyin hour 26. Taixuan stem/branch numbers and Nayin posterior numbers.
  const b = computeBailiu(7, 26, 'male');
  expect(b.ledger.day).toMatchObject({ stem: 7, branch: 8, nayin: 10, total: 25 });
  expect(b.ledger.hour).toMatchObject({ stem: 8, branch: 7, nayin: 11, total: 26 });
  expect(b.total).toBe(106);
  expect(b.remainder).toBe(46);
  expect(b.receivingGanzhi).toBe(21);
  expect(b.major[0]).toMatchObject({ branch: 5, firstNominalAge: 1, lastNominalAge: 4 });
  expect(b.major[1]).toMatchObject({ branch: 6, firstNominalAge: 5, lastNominalAge: 14 });
  expect(b.minor[1]?.branch).toBe(4);
});
it('closes all 720 natal counters into sixteen valid sky branches and preserves the three-count range', () => {
  for (let t = 1; t <= 720; t++) {
    const s = arrangeRendaoSpirits(t);
    expect(Object.keys(s.placements)).toHaveLength(16);
    expect(Object.values(s.placements).every((b) => Number.isInteger(b) && b >= 0 && b < 12)).toBe(
      true,
    );
    expect(s.heavenCount).toBe(t);
    expect(s.earthCount).toBe(((t - 1) % 72) + 1);
  }
});
