import { describe, expect, it } from 'vitest';
import {
  resolveCanonicalTimeContext,
  SOLAR_TERMS_24,
  type SolarTermCode,
} from '../src/kernel/index.js';
import {
  evaluateQimen,
  resolveQimenStemPair,
  resolveZhirunHalfYear,
} from '../src/systems/qimen/index.js';

const BASE_TIME = resolveCanonicalTimeContext({
  localIso: '2026-12-25T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
  useTrueSolarTime: false,
});

// Independent classical Chaibu 24 Solar Terms x 3 Yuan Bureau Table (Qimen Tongzong / Yuding Qimen Baojian)
const CLASSICAL_24_TERMS_BUREAUS: readonly (readonly [
  SolarTermCode,
  'yang' | 'yin',
  readonly [number, number, number],
])[] = [
  ['dongzhi', 'yang', [1, 7, 4]],
  ['xiaohan', 'yang', [2, 8, 5]],
  ['dahan', 'yang', [3, 9, 6]],
  ['lichun', 'yang', [8, 5, 2]],
  ['yushui', 'yang', [9, 6, 3]],
  ['jingzhe', 'yang', [1, 7, 4]],
  ['chunfen', 'yang', [3, 9, 6]],
  ['qingming', 'yang', [4, 1, 7]],
  ['guyu', 'yang', [5, 2, 8]],
  ['lixia', 'yang', [4, 1, 7]],
  ['xiaoman', 'yang', [5, 2, 8]],
  ['mangzhong', 'yang', [6, 3, 9]],
  ['xiazhi', 'yin', [9, 3, 6]],
  ['xiaoshu', 'yin', [8, 2, 5]],
  ['dashu', 'yin', [7, 1, 4]],
  ['liqiu', 'yin', [2, 5, 8]],
  ['chushu', 'yin', [1, 4, 7]],
  ['bailu', 'yin', [9, 3, 6]],
  ['qiufen', 'yin', [7, 1, 4]],
  ['hanlu', 'yin', [6, 9, 3]],
  ['shuangjiang', 'yin', [5, 8, 2]],
  ['lidong', 'yin', [6, 9, 3]],
  ['xiaoxue', 'yin', [5, 8, 2]],
  ['daxue', 'yin', [4, 7, 1]],
];

// Futou day ganzhi indices for Upper (0=Jia-Zi), Middle (20=Jia-Shen->branch 8? Wait: Si/Yin/Shen/Hai=middle -> Jia-Yin=50), Lower (Chen/Xu/Chou/Wei -> Jia-Chen=40)
const YUAN_DAY_GANZHI = [0, 50, 40] as const;

function makeQimenTime(term: SolarTermCode, dayGz: number, hourGz: number) {
  const termMeta = SOLAR_TERMS_24.find((t) => t.code === term);
  return {
    ...BASE_TIME,
    solarTerms: {
      ...BASE_TIME.solarTerms,
      currentTerm: {
        ...BASE_TIME.solarTerms.currentTerm,
        code: term,
        termIndex: termMeta ? termMeta.termIndex : 0,
      },
    },
    pillars: {
      ...BASE_TIME.pillars,
      day: {
        ...BASE_TIME.pillars.day,
        stemIndex: dayGz % 10,
        branchIndex: dayGz % 12,
        ganzhiIndex: dayGz,
      },
      hour: {
        stemIndex: hourGz % 10,
        branchIndex: hourGz % 12,
        ganzhiIndex: hourGz,
      },
    },
  };
}

describe('Qimen Dunjia Independent Classical Golden Suite (94 Cases)', () => {
  // 72 Cases: All 24 Solar Terms x 3 Yuan exact Dun, Bureau, Chief Star, and Chief Gate
  const bureauCases = CLASSICAL_24_TERMS_BUREAUS.flatMap(([term, dun, bureaus]) =>
    ([0, 1, 2] as const).map((yuan) => ({
      term,
      dun,
      yuan,
      expectedBureau: bureaus[yuan] as number,
    })),
  );

  it.each(bureauCases)(
    'classical bureau $term yuan=$yuan -> $dun $expectedBureau',
    ({ term, dun, yuan, expectedBureau }) => {
      // Jia-Zi hour (0) -> xun=0, xunInstrument=4 (Wu), Wu sits on bureau palace (or Kun-2 if bureau=5)
      const time = makeQimenTime(term, YUAN_DAY_GANZHI[yuan], 0);
      const chart = evaluateQimen(time, { bureauMethod: 'chaibu', plateMethod: 'zhuanpan' });
      expect(chart.dun).toBe(dun);
      expect(chart.yuan).toBe(yuan);
      expect(chart.bureau).toBe(expectedBureau);
      expect(chart.xunInstrument).toBe(4);
      const expectedChiefPalace = expectedBureau === 5 ? 2 : expectedBureau;
      expect(chart.chiefTarget).toBe(expectedChiefPalace);
      expect(chart.gateTarget).toBe(expectedChiefPalace);
      expect(chart.fuyin).toBe(true);
    },
  );

  // Hand-worked reverse Luoshu instrument order and counterclockwise spirit ring.
  it.each([
    {
      term: 'xiazhi',
      day: 0,
      hour: 2,
      earth: [[1], [2], [3], [9], [8], [7], [6], [5], [4]],
      gate: 7,
      spirits: [
        ['tortoise'],
        ['chief'],
        ['harmony'],
        ['yin'],
        [],
        ['earth'],
        ['heaven'],
        ['tiger'],
        ['snake'],
      ],
    },
    {
      term: 'xiazhi',
      day: 0,
      hour: 3,
      earth: [[1], [2], [3], [9], [8], [7], [6], [5], [4]],
      gate: 6,
      spirits: [
        ['yin'],
        ['tortoise'],
        ['chief'],
        ['heaven'],
        [],
        ['harmony'],
        ['tiger'],
        ['snake'],
        ['earth'],
      ],
    },
    {
      term: 'bailu',
      day: 40,
      hour: 6,
      earth: [[9], [8], [7], [6], [5], [4], [1], [2], [3]],
      gate: 9,
      spirits: [
        ['harmony'],
        ['earth'],
        ['snake'],
        ['chief'],
        [],
        ['tiger'],
        ['tortoise'],
        ['yin'],
        ['heaven'],
      ],
    },
    {
      term: 'hanlu',
      day: 0,
      hour: 7,
      earth: [[9], [8], [7], [6], [5], [4], [1], [2], [3]],
      gate: 8,
      spirits: [
        ['yin'],
        ['tortoise'],
        ['chief'],
        ['heaven'],
        [],
        ['harmony'],
        ['tiger'],
        ['snake'],
        ['earth'],
      ],
    },
  ])('reverse yin plates $term hour=$hour', ({ term, day, hour, earth, gate, spirits }) => {
    const chart = evaluateQimen(makeQimenTime(term as SolarTermCode, day, hour));
    expect(chart.dun).toBe('yin');
    expect(chart.palaces.map((p) => p.earthStems)).toEqual(earth);
    expect(chart.gateTarget).toBe(gate);
    expect(chart.palaces.map((p) => p.spirits)).toEqual(spirits);
  });

  // 18 Cases: Independent classical Shigan Keying (Qimen Zhigui v5 / Tongzong v1)
  const CLASSICAL_KEYING_CASES: readonly (readonly [
    string,
    number,
    number,
    number,
    string,
    'favorable' | 'adverse' | 'conditional' | 'restrained',
  ])[] = [
    ['Wu+Bing dragon_returns', 4, 2, 4, 'dragon_returns', 'conditional'],
    ['Bing+Wu bird_enters_nest', 2, 4, 4, 'bird_enters_nest', 'favorable'],
    ['Yi+Ding wonders_assist', 1, 3, 4, 'wonders_assist', 'favorable'],
    ['Yi+Xin dragon_escapes', 1, 7, 4, 'dragon_escapes', 'adverse'],
    ['Xin+Yi white_tiger_rages', 7, 1, 4, 'white_tiger_rages', 'adverse'],
    ['Bing+Geng fire_enters_venus', 2, 6, 4, 'fire_enters_venus', 'adverse'],
    ['Geng+Bing venus_enters_fire', 6, 2, 4, 'venus_enters_fire', 'conditional'],
    ['Ding+Wu dragon_turns_light', 3, 4, 4, 'dragon_turns_light', 'favorable'],
    ['Ding+Gui bird_enters_river', 3, 9, 4, 'bird_enters_river', 'adverse'],
    ['Ding+Ren five_spirits_combine', 3, 8, 4, 'five_spirits_combine', 'favorable'],
    ['Geng+Gui major_obstruction', 6, 9, 4, 'major_obstruction', 'adverse'],
    ['Geng+Ren minor_obstruction', 6, 8, 4, 'minor_obstruction', 'adverse'],
    ['Xin+Ding prison_spirit_gets_wonder', 7, 3, 4, 'prison_spirit_gets_wonder', 'favorable'],
    ['Ren+Wu snake_becomes_dragon', 8, 4, 4, 'snake_becomes_dragon', 'favorable'],
    ['Gui+Gui heaven_net_four_sides', 9, 9, 4, 'heaven_net_four_sides', 'adverse'],
    [
      'Ding+Geng year_month_day_hour_obstruction',
      3,
      6,
      4,
      'year_month_day_hour_obstruction',
      'adverse',
    ],
    ['Jia(Wu)+Bing alias dragon_returns', 0, 2, 4, 'dragon_returns', 'conditional'],
    ['Bing+Jia(Wu) alias bird_enters_nest', 2, 0, 4, 'bird_enters_nest', 'favorable'],
  ];

  it.each(CLASSICAL_KEYING_CASES)(
    'classical shigan keying %s',
    (_label, heaven, earth, xunInstrument, expectedName, expectedPolarity) => {
      const res = resolveQimenStemPair(heaven, earth, xunInstrument);
      expect(res.name).toBe(expectedName);
      expect(res.polarity).toBe(expectedPolarity);
      expect(res.clauseKey).toBe(`qimen:stem.${res.heaven}_${res.earth}`);
    },
  );

  // 4 Cases: Zhirun Intercalation & Feipan Yin/Yang Dun exact placements
  it('verifies Zhirun intercalary Mangzhong & Daxue blocks and Feipan Yang-1 / Yin-9 targets', () => {
    const yangHalf = { startDay: 0, endDay: 195, solstice: 'dongzhi' as const };
    const yinHalf = { startDay: 0, endDay: 195, solstice: 'xiazhi' as const };
    expect(resolveZhirunHalfYear(180, yangHalf)).toMatchObject({
      term: 'mangzhong',
      yuan: 0,
      intercalary: true,
    });
    expect(resolveZhirunHalfYear(185, yinHalf)).toMatchObject({
      term: 'daxue',
      yuan: 1,
      intercalary: true,
    });

    const yangFei = evaluateQimen(makeQimenTime('dongzhi', 0, 1), { plateMethod: 'feipan' });
    expect(yangFei.dun).toBe('yang');
    expect(yangFei.bureau).toBe(1);
    expect(yangFei.chiefTarget).toBe(9);
    expect(yangFei.gateTarget).toBe(2);

    const yinFei = evaluateQimen(makeQimenTime('xiazhi', 0, 1), { plateMethod: 'feipan' });
    expect(yinFei.dun).toBe('yin');
    expect(yinFei.bureau).toBe(9);
    expect(yinFei.palaces.every((p) => p.stars.length === 1 && p.heavenStems.length === 1)).toBe(
      true,
    );
    expect(new Set(yinFei.palaces.flatMap((p) => p.stars)).size).toBe(9);
  });
});
