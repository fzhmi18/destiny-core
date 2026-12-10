import {
  deriveMonthStemFromYearStem,
  ganzhiFromStemBranch,
  pillarFromGanzhiIndex,
  type PillarIndices,
} from '../../../kernel/index.js';
import {
  getBranchMeta,
  getStemMeta,
  type EarthlyBranchCode,
  type HeavenlyStemCode,
} from '../../../primitives/index.js';
import type { B1NatalChartPayload, DayunStep } from '../types.js';

export function formatGanzhiCode(p: PillarIndices): `${HeavenlyStemCode}_${EarthlyBranchCode}` {
  return `${getStemMeta(p.stemIndex).code}_${getBranchMeta(p.branchIndex).code}`;
}

export function deriveLiunianPillar(gregorianYear: number): PillarIndices {
  return pillarFromGanzhiIndex(gregorianYear - 1984);
}

export function deriveTwelveLiuyuePillars(liunianStemIndex: number): readonly PillarIndices[] {
  const months: PillarIndices[] = [];
  for (let m = 0; m < 12; m += 1) {
    const branchIndex = (2 + m) % 12;
    const stemIndex = deriveMonthStemFromYearStem(liunianStemIndex, branchIndex);
    months.push(ganzhiFromStemBranch(stemIndex, branchIndex));
  }
  return months;
}

export interface ActiveLuckResolution {
  readonly stage: 'tongxian_xiaoyun' | 'dayun' | 'dayun_handover';
  readonly primaryPillar: PillarIndices;
  readonly secondaryPillar: PillarIndices | null;
  readonly secondaryBlendWeight: number;
  readonly dayunStep: DayunStep | null;
}

function resolveXiaoyunPillar(b1: B1NatalChartPayload, age: number): PillarIndices {
  const clampedAge = Math.max(1, Math.round(age));
  const hit = b1.xiaoyun.find((x) => x.age === clampedAge);
  if (hit) {
    return hit.indices;
  }
  const sign = b1.dayun.direction === 'forward' ? 1 : -1;
  const anchor = b1.pillars.hour ? b1.pillars.hour.indices : b1.pillars.day.indices;
  return pillarFromGanzhiIndex(anchor.ganzhiIndex + clampedAge * sign);
}

function buildStepHandover(
  cur: DayunStep,
  next: DayunStep,
  age: number,
  halfWin: number,
): ActiveLuckResolution {
  const incomingRatio = Number(((age - (cur.endAgeYears - halfWin)) / (2 * halfWin)).toFixed(4));
  const takeNext = incomingRatio >= 0.5;
  return {
    stage: 'dayun_handover',
    primaryPillar: takeNext ? next.indices : cur.indices,
    secondaryPillar: takeNext ? cur.indices : next.indices,
    secondaryBlendWeight: Number((takeNext ? 1 - incomingRatio : incomingRatio).toFixed(4)),
    dayunStep: takeNext ? next : cur,
  };
}

export function resolveActiveLuckAtAge(
  b1: B1NatalChartPayload,
  age: number,
  transitionWindowYears: number,
): ActiveLuckResolution {
  const steps = b1.dayun.steps;
  const firstStep = steps[0];
  const halfWin = Math.max(0.25, transitionWindowYears / 2);

  if (!firstStep || age < firstStep.startAgeYears - halfWin) {
    return {
      stage: 'tongxian_xiaoyun',
      primaryPillar: resolveXiaoyunPillar(b1, age),
      secondaryPillar: null,
      secondaryBlendWeight: 0,
      dayunStep: null,
    };
  }

  if (age < firstStep.startAgeYears + halfWin) {
    const ratio = Number(((age - (firstStep.startAgeYears - halfWin)) / (2 * halfWin)).toFixed(4));
    return {
      stage: 'dayun_handover',
      primaryPillar: firstStep.indices,
      secondaryPillar: resolveXiaoyunPillar(b1, age),
      secondaryBlendWeight: Number((1 - ratio).toFixed(4)),
      dayunStep: firstStep,
    };
  }

  for (let i = 0; i < steps.length; i += 1) {
    const cur = steps[i] as DayunStep;
    const next = steps[i + 1];
    if (next && Math.abs(age - cur.endAgeYears) <= halfWin) {
      return buildStepHandover(cur, next, age, halfWin);
    }
    if (age < cur.endAgeYears || i === steps.length - 1) {
      return {
        stage: 'dayun',
        primaryPillar: cur.indices,
        secondaryPillar: null,
        secondaryBlendWeight: 0,
        dayunStep: cur,
      };
    }
  }

  return {
    stage: 'dayun',
    primaryPillar: firstStep.indices,
    secondaryPillar: null,
    secondaryBlendWeight: 0,
    dayunStep: firstStep,
  };
}
