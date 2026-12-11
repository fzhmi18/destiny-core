import { describe, expect, it } from 'vitest';
import { resolveRendaoHuayao } from '../src/huayao.js';

describe('Arts 698 day-stem and day-branch Huayao, facsimile page 48', () => {
  it('transcribes all ten year-stem columns without reusing the day table', () => {
    const expected = [
      'xiaoyou',
      'hostGeneral',
      'guestGeneral',
      'xiaoyou',
      'chenji',
      'minji',
      'hostGeneral',
      'wufu',
      'wufu',
      'shiji',
    ];
    for (let yearStem = 0; yearStem < 10; yearStem++) {
      const r = resolveRendaoHuayao(7, 7, yearStem);
      expect(r.yearStemStars?.find((s) => s.role === 'tianyuan_guan')?.deity).toBe(
        expected[yearStem],
      );
      expect(r.yearStemStars).toHaveLength(3);
    }
    expect(resolveRendaoHuayao(0, 0).yearStemStatus).toBe('missing_year_stem');
    expect(() => resolveRendaoHuayao(0, 0, 10)).toThrow();
  });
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
