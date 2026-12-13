import type { ObservabilityLimitation } from 'destiny-core/types';
import { DestinyValidationError } from 'destiny-core/types';
import { integer, mod, at } from './math.js';
import { HUMAN_PALACES, TRANSFORM_STARTS, TRANSFORM_YEARS } from './registries/life.registry.js';
import { computeBailiu } from './bailiu.js';
import { arrangeRendaoSpirits } from './rendao-spirits.js';
import { accumulateRendaoTime } from './rendao-accumulation.js';
import type { RendaoEpoch } from './rendao-accumulation.js';
import type { CanonicalTimeContext } from 'destiny-core/kernel';
import { RENDAO_HARMONY } from './registries/counts.registry.js';
import { resolveRendaoHuayao } from './huayao.js';
/** Jicheng Arts v698: twelve human palaces bearing sixteen spirits, not sixteen human palaces. */
export function buildTaiyiLifeStructure(
  pillars: {
    readonly yearBranch: number;
    readonly monthBranch: number;
    readonly dayBranch: number;
    readonly dayStem: number;
    readonly hourBranch: number;
  },
  gender: 'male' | 'female',
) {
  for (const b of [pillars.yearBranch, pillars.monthBranch, pillars.dayBranch, pillars.hourBranch])
    integer(b, 0, 11);
  integer(pillars.dayStem, 0, 9);
  if (gender !== 'male' && gender !== 'female')
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Explicit gender required for the classical directional rule.',
    );
  const direction = (pillars.dayStem % 2 === 0) === (gender === 'male') ? 1 : -1;
  const lifeBranch = mod(
    pillars.monthBranch + direction * mod(pillars.hourBranch - pillars.yearBranch, 12),
    12,
  );
  const bodyBranch = mod(
    pillars.dayBranch - direction * mod(pillars.hourBranch - pillars.monthBranch, 12),
    12,
  );
  const transform = pillars.dayStem % 5;
  const firstYears = at(TRANSFORM_YEARS, transform);
  const firstBranch = at(TRANSFORM_STARTS, transform);
  const travel = gender === 'male' ? 1 : -1;
  return {
    source: 'jicheng.698.rendao',
    status: 'partial_classical_structure',
    lifeBranch,
    bodyBranch,
    direction,
    skyAtGround: Array.from({ length: 12 }, (_, ground) =>
      mod(pillars.monthBranch + pillars.hourBranch - ground, 12),
    ),
    humanPalaces: HUMAN_PALACES.map((role, i) => ({ role, branch: mod(lifeBranch + i, 12) })),
    yangjiu: Array.from({ length: 12 }, (_, i) => ({
      branch: mod(firstBranch + i * travel, 12),
      firstNominalAge: i === 0 ? 1 : firstYears + (i - 1) * 10 + 1,
      lastNominalAge: i === 0 ? firstYears : firstYears + i * 10,
      agePolicy: 'classical_nominal_inclusive',
    })),
    observabilityLimitations: lifeStructureLimitations,
    formulaLedger: [
      'sky(ground) = (month + hour - ground) mod 12',
      'life = (month + day-polarity/gender-direction * ((hour - year) mod 12)) mod 12',
      'body = (day - day-polarity/gender-direction * ((hour - month) mod 12)) mod 12',
      'yangjiu = transformed day stem growth origin; first 1/2/3/4/5 nominal years then ten years per branch',
    ],
  };
}
export function buildTaiyiLifeChart(
  time: CanonicalTimeContext,
  gender: 'male' | 'female',
  epoch: RendaoEpoch,
) {
  const hour = time.pillars.hour;
  if (!hour) throw new DestinyValidationError('ERR_UNKNOWN_HOUR', 'Rendao requires a known hour.');
  const structure = buildTaiyiLifeStructure(
    {
      yearBranch: time.pillars.year.branchIndex,
      monthBranch: time.pillars.month.branchIndex,
      dayBranch: time.pillars.day.branchIndex,
      dayStem: time.pillars.day.stemIndex,
      hourBranch: time.pillars.hour.branchIndex,
    },
    gender,
  );
  const accumulation = accumulateRendaoTime(time, epoch);
  const spirits = arrangeRendaoSpirits(accumulation.heavenCount);
  const groundForSky = (sky: number) =>
    mod(time.pillars.month.branchIndex + hour.branchIndex - sky, 12);
  const deityPlacements = Object.entries(spirits.placements).map(([deity, skyBranch]) => ({
    deity,
    skyBranch,
    groundBranch: groundForSky(skyBranch),
    humanPalace:
      structure.humanPalaces.find((p) => p.branch === groundForSky(skyBranch))?.role ?? null,
  }));
  return {
    ...structure,
    status: 'source_arithmetic_with_explicit_textual_disagreements',
    accumulation,
    spirits,
    deityPlacements,
    huayao: resolveRendaoHuayao(
      time.pillars.day.stemIndex,
      time.pillars.day.branchIndex,
      time.pillars.year.stemIndex,
    ),
    diagnostics: {
      sourceSection: 'jicheng.698.life_body_opposition_and_trines',
      confidence: 'heuristic',
      palaceEvidence: structure.humanPalaces.map((palace) => ({
        ...palace,
        occupants: deityPlacements
          .filter((p) => p.groundBranch === palace.branch)
          .map((p) => p.deity),
        opposing: deityPlacements
          .filter((p) => p.groundBranch === mod(palace.branch + 6, 12))
          .map((p) => p.deity),
        trines: deityPlacements
          .filter((p) =>
            [mod(palace.branch + 4, 12), mod(palace.branch + 8, 12)].includes(p.groundBranch),
          )
          .map((p) => p.deity),
      })),
      countHarmony: {
        host: rendaoHarmony(spirits.counts.host),
        guest: rendaoHarmony(spirits.counts.guest),
      },
      dignityStatus: 'full_dignity_and_huayao_tables_not_yet_collated',
    },
    bailiu: computeBailiu(time.pillars.day.ganzhiIndex, time.pillars.hour.ganzhiIndex, gender),
    observabilityLimitations: lifeChartLimitations,
  };
}
function rendaoHarmony(value: number) {
  return (
    RENDAO_HARMONY.find((row) => (row.values as readonly number[]).includes(value))?.code ?? null
  );
}

const lifeStructureLimitations: readonly ObservabilityLimitation[] = [
  {
    code: 'taiyi_life_chart_classical_heuristic',
    systemId: 'taiyi',
    affectedNodeIds: ['taiyi:TY3'],
    severity: 'info',
    clauseKey: 'taiyi:boundary.modern_empirical_scope',
  },
];
const lifeChartLimitations: readonly ObservabilityLimitation[] = [
  ...lifeStructureLimitations,
  {
    code: 'TAIYI_DAY_ANCHOR_PENDING_COLLATION',
    systemId: 'taiyi',
    affectedNodeIds: ['taiyi:TY1', 'taiyi:TY3'],
    severity: 'info',
    clauseKey: 'taiyi:epoch.day',
  },
  {
    code: 'TAIYI_CLASSICAL_TABLE_DISAGREEMENTS',
    systemId: 'taiyi',
    affectedNodeIds: ['taiyi:TY3'],
    severity: 'info',
    clauseKey: 'taiyi:boundary.modern_empirical_scope',
  },
];
