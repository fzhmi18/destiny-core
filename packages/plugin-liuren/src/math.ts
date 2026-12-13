import { DestinyValidationError } from 'destiny-core/types';
import {
  getBranchMeta,
  getStemMeta,
  getWuxingInteraction,
  wuxingControls,
} from 'destiny-core/primitives';
import type { Wuxing } from 'destiny-core/primitives';

export const mod12 = (n: number): number => ((n % 12) + 12) % 12;
export const mod60 = (n: number): number => ((n % 60) + 60) % 60;
export const branchElement = (b: number): Wuxing => getBranchMeta(b).wuxing;
export const stemElement = (s: number): Wuxing => getStemMeta(s).wuxing;
export const controls = (a: Wuxing, b: Wuxing): boolean => wuxingControls(a) === b;
export const interaction = (a: number, b: number) =>
  getWuxingInteraction(branchElement(a), branchElement(b));
export function assertIndex(n: number, max: number, name: string): void {
  if (!Number.isInteger(n) || n < 0 || n > max)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', `Invalid ${name}: ${n}`);
}
