import { DestinyValidationError } from 'destiny-core/types';
import { MANSIONS_28 } from 'destiny-core/primitives';
import type { MansionRegistry } from './profile.js';
import { ANCIENT_MANSION_WIDTHS, QING_MANSION_BASELINE } from './registries/baselines.registry.js';
import { required } from './checked.js';

export function ancientMansionBaseline(): MansionRegistry {
  const total = ANCIENT_MANSION_WIDTHS.reduce((sum: number, width) => sum + width, 0);
  let previous = 0;
  const boundaries = MANSIONS_28.map((m, i) => {
    const startArcseconds = (720960 + Math.round((previous / total) * 1296000)) % 1296000;
    previous += required(ANCIENT_MANSION_WIDTHS[i]);
    return { code: m.code, startArcseconds };
  });
  return {
    registryId: 'han_widths:normalized_360:Qing_Jiao_alignment:project:v1',
    source:
      'Chouren Zhuan Sibian Han mansion widths; project normalization and Jiao-origin alignment',
    calibrationStatus: 'custom',
    coordinateFrame: 'tropical_ecliptic_of_date',
    limitations: ['ancient_equatorial_widths_normalized', 'project_ecliptic_alignment'],
    boundaries,
  };
}
export function mansionBaselineAtUtc(table: MansionRegistry, utcMs: number): MansionRegistry {
  if (!Number.isFinite(utcMs) || !Number.isFinite(new Date(utcMs).getTime()))
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Invalid mansion evaluation timestamp.',
    );
  if (!table.epochUtcIso || table.precessionArcsecondsPerYear === undefined) return table;
  const years = (utcMs - Date.parse(table.epochUtcIso)) / (365.25 * 86400000);
  const totalShift = Math.round(years * table.precessionArcsecondsPerYear);
  const delta = totalShift - (table.appliedPrecessionArcseconds ?? 0);
  return {
    ...table,
    appliedPrecessionArcseconds: totalShift,
    boundaries: table.boundaries.map((b) => ({
      ...b,
      startArcseconds: (((b.startArcseconds + delta) % 1296000) + 1296000) % 1296000,
    })),
  };
}
export function defaultMansionBaseline(basis: string) {
  return basis === 'ancient_fixed_mansion' ? ancientMansionBaseline() : QING_MANSION_BASELINE;
}
