import { describe, expect, it } from 'vitest';
import {
  ALL_SHISHEN,
  composeHexagramMask,
  deriveChangshengStage,
  deriveShishen,
  deriveWuxingChangshengStage,
  describeHexagram,
  detectBranchAnhe,
  detectBranchBanheOrGonghe,
  detectBranchLiuhe,
  detectBranchPairXing,
  detectBranchSanheTriad,
  detectBranchSanhuiTriad,
  detectBranchSanxingTriad,
  detectPillarFanyin,
  detectStemWuhe,
  detectZodiacAspect,
  eclipticToZodiacPosition,
  evaluatePillarRelations,
  findStemByShishen,
  getBranchCanggan,
  getMansion27,
  getMansion28,
  getNayinForGanzhi,
  getTwelvePalaceTopology,
  getWuxingInteraction,
  getXunkongBranches,
  invertedHexagramMask,
  isBranchInXunkong,
  isBranchLiuchong,
  isBranchLiuhai,
  isBranchLiupo,
  isStemSichong,
  mansionForwardDistance,
  MANSIONS_27,
  MANSIONS_28,
  nuclearHexagramMask,
  oppositeHexagramMask,
  oppositeSixteenDeityRing,
  SIXTEEN_DEITY_RING,
  stepSixteenDeityRing,
  transformHexagramLines,
  WUXING_ORDER,
  wuxingControls,
  wuxingGenerates,
} from 'destiny-core/primitives';

describe('L1 Primitives & Relational Algebra Formal Invariants', () => {
  it('verifies exhaustive symmetry and exact cardinality of Stem binary relations', () => {
    let wuhePairs = 0;
    let sichongPairs = 0;
    for (let a = 0; a < 10; a += 1) {
      for (let b = 0; b < 10; b += 1) {
        expect(detectStemWuhe(a, b)).toBe(detectStemWuhe(b, a));
        expect(isStemSichong(a, b)).toBe(isStemSichong(b, a));
        if (a < b && detectStemWuhe(a, b) !== null) {
          wuhePairs += 1;
        }
        if (a < b && isStemSichong(a, b)) {
          sichongPairs += 1;
        }
      }
    }
    expect(wuhePairs).toBe(5);
    expect(sichongPairs).toBe(4);
  });

  it('verifies exhaustive symmetry and exact cardinality of Branch binary relations', () => {
    const counts = { liuhe: 0, liuchong: 0, liuhai: 0, liupo: 0, anhe: 0, banhe: 0, gonghe: 0 };
    const incIf = (cond: unknown, key: keyof typeof counts): void => {
      if (cond) {
        counts[key] += 1;
      }
    };

    for (let a = 0; a < 12; a += 1) {
      for (let b = 0; b < 12; b += 1) {
        expect(detectBranchLiuhe(a, b)).toBe(detectBranchLiuhe(b, a));
        expect(isBranchLiuchong(a, b)).toBe(isBranchLiuchong(b, a));
        expect(isBranchLiuhai(a, b)).toBe(isBranchLiuhai(b, a));
        expect(isBranchLiupo(a, b)).toBe(isBranchLiupo(b, a));
        expect(detectBranchAnhe(a, b)).toBe(detectBranchAnhe(b, a));
        expect(detectBranchPairXing(a, b)).toBe(detectBranchPairXing(b, a));
        expect(detectBranchBanheOrGonghe(a, b)).toEqual(detectBranchBanheOrGonghe(b, a));

        if (a < b) {
          incIf(detectBranchLiuhe(a, b), 'liuhe');
          incIf(isBranchLiuchong(a, b), 'liuchong');
          incIf(isBranchLiuhai(a, b), 'liuhai');
          incIf(isBranchLiupo(a, b), 'liupo');
          incIf(detectBranchAnhe(a, b), 'anhe');
          const bg = detectBranchBanheOrGonghe(a, b);
          incIf(bg?.subKind === 'gonghe', 'gonghe');
          incIf(Boolean(bg && bg.subKind !== 'gonghe'), 'banhe');
        }
      }
    }

    expect(counts).toEqual({
      liuhe: 6,
      liuchong: 6,
      liuhai: 6,
      liupo: 6,
      anhe: 4,
      banhe: 8,
      gonghe: 4,
    });
  });

  it('verifies complete partition & permutation invariance of Sanhe, Sanhui, and Sanxing triads', () => {
    const sanheHits: number[][] = [];
    const sanhuiHits: number[][] = [];
    const sanxingHits: number[][] = [];

    for (let i = 0; i < 12; i += 1) {
      for (let j = i + 1; j < 12; j += 1) {
        for (let k = j + 1; k < 12; k += 1) {
          const sh = detectBranchSanheTriad(i, j, k);
          if (sh) {
            sanheHits.push([i, j, k]);
            expect(detectBranchSanheTriad(k, i, j)).toBe(sh);
            expect(detectBranchSanheTriad(j, k, i)).toBe(sh);
          }
          const shui = detectBranchSanhuiTriad(i, j, k);
          if (shui) {
            sanhuiHits.push([i, j, k]);
            expect(detectBranchSanhuiTriad(k, j, i)).toBe(shui);
          }
          const sx = detectBranchSanxingTriad(i, j, k);
          if (sx) {
            sanxingHits.push([i, j, k]);
            expect(detectBranchSanxingTriad(j, i, k)).toBe(sx);
          }
        }
      }
    }

    // Both Sanhe (4 triads) and Sanhui (4 triads) partition all 12 Earthly Branches disjointly
    expect(sanheHits).toHaveLength(4);
    expect(new Set(sanheHits.flat()).size).toBe(12);
    expect(sanhuiHits).toHaveLength(4);
    expect(new Set(sanhuiHits.flat()).size).toBe(12);
    expect(sanxingHits).toHaveLength(2);
  });

  it('verifies Ten-Gods bijection, Five-Element cycle, Canggan schools, Changsheng, Nayin & Xunkong', () => {
    for (const el of WUXING_ORDER) {
      const gen = wuxingGenerates(el);
      const ctl = wuxingControls(el);
      expect(getWuxingInteraction(el, gen)).toBe('generates');
      expect(getWuxingInteraction(gen, el)).toBe('generated_by');
      expect(getWuxingInteraction(el, ctl)).toBe('controls');
      expect(getWuxingInteraction(ctl, el)).toBe('controlled_by');
      // Mother of child I generate controls what I control's child: 5-cycle commutativity
      expect(wuxingControls(wuxingGenerates(el))).toBe(wuxingGenerates(wuxingControls(el)));
    }

    for (let dm = 0; dm < 10; dm += 1) {
      const produced = new Set<string>();
      for (let target = 0; target < 10; target += 1) {
        const god = deriveShishen(dm, target);
        produced.add(god);
        expect(findStemByShishen(dm, god)).toBe(target);
      }
      expect(produced.size).toBe(ALL_SHISHEN.length);
    }

    for (let b = 0; b < 12; b += 1) {
      for (const school of [
        'yuanhai_standard',
        'sanming_extended',
        'mangpai_simplified',
      ] as const) {
        const entries = getBranchCanggan(b, school);
        expect(entries.length).toBeGreaterThanOrEqual(1);
        expect(entries[0]?.role).toBe('primary');
      }
    }

    // Changsheng: Jia wood starts at Hai(11) forward -> Linguan at Yin(2), Diwang at Mao(3)
    expect(deriveChangshengStage(0, 11).stageCode).toBe('changsheng');
    expect(deriveChangshengStage(0, 2).stageCode).toBe('linguan');
    // Yi wood reverse starts at Wu(6) -> Linguan at Mao(3)
    expect(deriveChangshengStage(1, 6, { changshengYinRule: 'reverse_yin' }).stageCode).toBe(
      'changsheng',
    );
    expect(deriveChangshengStage(1, 3, { changshengYinRule: 'reverse_yin' }).stageCode).toBe(
      'linguan',
    );
    expect(deriveChangshengStage(1, 11, { changshengYinRule: 'same_as_yang' }).stageCode).toBe(
      'changsheng',
    );
    expect(deriveWuxingChangshengStage('earth', 8, 'water_earth_co_palace').stageCode).toBe(
      'changsheng',
    );

    // 60 Jiazi Nayin & 6 Xun Xunkong conservation
    const voidPairs = new Set<string>();
    for (let gz = 0; gz < 60; gz += 1) {
      expect(getNayinForGanzhi(gz)).toEqual(getNayinForGanzhi(gz - (gz % 2)));
      const [v1, v2] = getXunkongBranches(gz);
      expect(isBranchInXunkong(gz, v1)).toBe(true);
      expect(isBranchInXunkong(gz, v2)).toBe(true);
      expect(isBranchInXunkong(gz, gz % 12)).toBe(false);
      voidPairs.add(`${v1}-${v2}`);
    }
    expect(voidPairs.size).toBe(6);
  });

  it('verifies 27/28 Mansions cyclic conservation, 8-Palace 64 Hexagrams, 12-Palace, 16-Deity & Zodiac geometry', () => {
    expect(MANSIONS_28).toHaveLength(28);
    expect(MANSIONS_27).toHaveLength(27);
    expect(MANSIONS_27.some((m) => (m.code as string) === 'niu')).toBe(false);

    for (let i = 0; i < 28; i += 1) {
      expect(getMansion28(i + 28).code).toBe(getMansion28(i).code);
      const next = (i + 7) % 28;
      expect(mansionForwardDistance(i, next, 28) + mansionForwardDistance(next, i, 28)).toBe(28);
    }
    for (let i = 0; i < 27; i += 1) {
      expect(getMansion27(i + 27).code).toBe(getMansion27(i).code);
      const next = (i + 5) % 27;
      expect(mansionForwardDistance(i, next, 27) + mansionForwardDistance(next, i, 27)).toBe(27);
    }

    // 64 Hexagrams form an exact 8 Palaces x 8 Generations bijection
    const palaceGenPairs = new Set<string>();
    for (let m = 0; m < 64; m += 1) {
      const desc = describeHexagram(m);
      palaceGenPairs.add(`${desc.palaceTrigram.code}:${desc.generation}`);
      expect(Math.abs(desc.shiLine - desc.yingLine)).toBe(3);
      expect(oppositeHexagramMask(oppositeHexagramMask(m))).toBe(m);
      expect(invertedHexagramMask(invertedHexagramMask(m))).toBe(m);
      expect(transformHexagramLines(transformHexagramLines(m, [1, 4, 6]), [1, 4, 6])).toBe(m);
      expect(nuclearHexagramMask(m)).toBeGreaterThanOrEqual(0);
    }
    expect(palaceGenPairs.size).toBe(64);
    expect(composeHexagramMask(7, 5)).toBe(7 | (5 << 3)); // Huo Tian Da You -> Gui Hun of Qian
    expect(describeHexagram(composeHexagramMask(7, 5)).generation).toBe('gui_hun');

    // 12-Palace & 16-Deity ring involutions
    for (let p = 0; p < 12; p += 1) {
      const topo = getTwelvePalaceTopology(p);
      expect(getTwelvePalaceTopology(topo.oppositePalace).oppositePalace).toBe(p);
      expect(getTwelvePalaceTopology(topo.sixHarmonyPalace).sixHarmonyPalace).toBe(p);
    }
    expect(SIXTEEN_DEITY_RING).toHaveLength(16);
    expect(SIXTEEN_DEITY_RING.filter((n) => n.isCornerTrigram)).toHaveLength(4);
    for (let r = 0; r < 16; r += 1) {
      expect(oppositeSixteenDeityRing(oppositeSixteenDeityRing(r).ringIndex).ringIndex).toBe(r);
      expect(stepSixteenDeityRing(r, 16).ringIndex).toBe(r);
    }

    // Zodiac aspect applying vs separating vs stationary & minor aspects + wraparound angles
    expect(eclipticToZodiacPosition(315).signCode).toBe('aquarius');
    expect(eclipticToZodiacPosition(-45).signCode).toBe('aquarius');
    const applyingTrine = detectZodiacAspect({
      longitudeADeg: 355,
      longitudeBDeg: 118,
      speedADegPerDay: 13.2,
      speedBDegPerDay: 1.0,
    });
    expect(applyingTrine?.aspectCode).toBe('trine');
    expect(applyingTrine?.motionPhase).toBe('applying');

    const separatingSquare = detectZodiacAspect({
      longitudeADeg: 92,
      longitudeBDeg: 0,
      speedADegPerDay: 12.0,
      speedBDegPerDay: 1.0,
    });
    expect(separatingSquare?.aspectCode).toBe('square');
    expect(separatingSquare?.motionPhase).toBe('separating');

    const stationaryConj = detectZodiacAspect({
      longitudeADeg: 50,
      longitudeBDeg: 50,
      speedADegPerDay: 1.0,
      speedBDegPerDay: 1.0,
    });
    expect(stationaryConj?.motionPhase).toBe('exact_stationary');

    const minorQuincunx = detectZodiacAspect({
      longitudeADeg: 10,
      longitudeBDeg: 161,
      includeMinor: true,
      customOrbs: { quincunx: 2.5 },
    });
    expect(minorQuincunx?.aspectCode).toBe('quincunx');
  });

  it('transitions relation edges across ACTIVE, TRANSFORMED, BLOCKED, and CONDITIONAL states', () => {
    // 1. Adjacent Jia-Ji Wuhe in Chen/Wei earth month -> TRANSFORMED
    const transformed = evaluatePillarRelations({
      monthBranchIndex: 4, // Chen earth month catalyzes Jia-Ji earth
      slots: [
        { slotId: 'p0', positionIndex: 0, stemIndex: 0, branchIndex: 2 }, // Jia-Yin
        { slotId: 'p1', positionIndex: 1, stemIndex: 5, branchIndex: 3 }, // Ji-Mao
      ],
    });
    expect(transformed.find((e) => e.relationType === 'STEM_WUHE')?.state).toBe('TRANSFORMED');

    // 2. Adjacent Ding(3)-Ren(8) wood Wuhe in You(9) metal month without wood catalyst -> ACTIVE (bound, untransformed)
    const activeCheck = evaluatePillarRelations({
      monthBranchIndex: 9,
      slots: [
        { slotId: 'p0', positionIndex: 0, stemIndex: 3, branchIndex: 7 }, // Ding-Wei
        { slotId: 'p1', positionIndex: 1, stemIndex: 8, branchIndex: 9 }, // Ren-You
      ],
    });
    expect(activeCheck.find((e) => e.relationType === 'STEM_WUHE')?.state).toBe('ACTIVE');

    // 3. Adjacent Zi-Chou Liuhe broken by adjacent Zi-Wu Liuchong -> BLOCKED; Gonghe & Distant -> CONDITIONAL
    const blockedAndConditional = evaluatePillarRelations({
      monthBranchIndex: 6,
      slots: [
        { slotId: 'p0', positionIndex: 0, stemIndex: 0, branchIndex: 8 }, // Jia-Shen
        { slotId: 'p1', positionIndex: 1, stemIndex: 2, branchIndex: 0 }, // Bing-Zi
        { slotId: 'p2', positionIndex: 2, stemIndex: 3, branchIndex: 1 }, // Ding-Chou (Zi-Chou Liuhe)
        { slotId: 'p3', positionIndex: 3, stemIndex: 6, branchIndex: 6 }, // Geng-Wu (Chou-Wu Hai, Zi-Wu separated clash)
      ],
    });
    // Distant Jia(0)-Geng(6) clash across pos 0..3 -> CONDITIONAL
    expect(blockedAndConditional.find((e) => e.relationType === 'STEM_SICHONG')?.state).toBe(
      'CONDITIONAL',
    );
    expect(
      detectPillarFanyin({ stemIndex: 0, branchIndex: 0 }, { stemIndex: 6, branchIndex: 6 }),
    ).toBe('tian_chong_di_chong');

    // Explicit adjacent Zi-Wu clash breaking adjacent Zi-Chou Liuhe -> BLOCKED
    const clashBreaksLiuhe = evaluatePillarRelations({
      monthBranchIndex: 4,
      slots: [
        { slotId: 'p0', positionIndex: 0, stemIndex: 4, branchIndex: 6 }, // Wu-Wu
        { slotId: 'p1', positionIndex: 1, stemIndex: 0, branchIndex: 0 }, // Jia-Zi (adjacent clash with p0)
        { slotId: 'p2', positionIndex: 2, stemIndex: 1, branchIndex: 1 }, // Yi-Chou (Zi-Chou Liuhe hit by p0-p1 clash)
      ],
    });
    expect(clashBreaksLiuhe.find((e) => e.relationType === 'BRANCH_LIUHE')?.state).toBe('BLOCKED');
  });
});
