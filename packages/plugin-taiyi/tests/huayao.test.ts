import { describe, expect, it } from 'vitest';
import { resolveRendaoHuayao } from '../src/huayao.js';

describe('Arts 698 day-stem and day-branch Huayao, facsimile page 48', () => {
  it('reads the Xin column independently of the natal spirit placement algorithm', () => {
    const result = resolveRendaoHuayao(7, 7);
    expect(Object.fromEntries(result.dayStemStars.map((s) => [s.role, s.deity]))).toEqual({
      tianyuan_luzhu: 'guestGeneral',
      guan: 'shiji',
      wife_wealth: 'guestDeputy',
      ji: 'diyi',
      gui: 'feifu',
    });
    expect(result.dayBranchStars).toEqual({ fuxing: ['chenji', 'shiji'], huangenBranch: 11 });
  });
  it('preserves the printed Yin-Wu-Xu table addition instead of hiding its prose variance', () => {
    expect(resolveRendaoHuayao(0, 2).dayBranchStars.fuxing).toEqual([
      'junji',
      'wenchang',
      'sishen',
    ]);
    expect(() => resolveRendaoHuayao(10, 0)).toThrow(RangeError);
  });
});
