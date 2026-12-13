import { DestinyValidationError } from 'destiny-core/types';
import { signedAngularDifferenceDeg } from 'destiny-core/primitives';
/** Bracketed roots on a circular coordinate; a discontinuity at the opposite point is rejected. */
export function searchAngularContacts(params: {
  readonly startUtcMs: number;
  readonly endUtcMs: number;
  readonly stepDays: number;
  readonly toleranceSeconds: number;
  readonly residual: (utcMs: number) => number | null;
}): number[] {
  const { startUtcMs: start, endUtcMs: end, residual } = params;
  validateSearch(start, end, params.stepDays, params.toleranceSeconds);
  const roots: number[] = [];
  for (let left = start; left < end; left += params.stepDays * 86400000) {
    const right = Math.min(end, left + params.stepDays * 86400000),
      a = residual(left),
      b = residual(right);
    if (a === null || b === null) continue;
    const x = signedAngularDifferenceDeg(0, a),
      y = signedAngularDifferenceDeg(0, b);
    if (!Number.isFinite(x) || !Number.isFinite(y))
      throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Nonfinite contact residual.');
    if (x * y > 0 || Math.abs(x - y) >= 180) continue;
    const root = bisect(left, right, x, residual, params.toleranceSeconds * 1000);
    if (root < end && !roots.some((r) => Math.abs(r - root) <= params.toleranceSeconds * 2000))
      roots.push(root);
  }
  return roots;
}
function validateSearch(start: number, end: number, step: number, tolerance: number) {
  if (
    ![start, end, step, tolerance].every(Number.isFinite) ||
    end <= start ||
    step <= 0 ||
    tolerance <= 0
  )
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Invalid contact search interval or tolerance.',
    );
  if (Math.ceil((end - start) / (step * 86400000)) > 20000)
    throw new DestinyValidationError(
      'ERR_OUT_OF_RANGE',
      'Contact search exceeds the 20000-step execution budget.',
    );
}
function bisect(
  start: number,
  end: number,
  leftResidual: number,
  residual: (t: number) => number | null,
  toleranceMs: number,
) {
  let left = start,
    right = end,
    x = leftResidual;
  if (Math.abs(x) < 1e-12) return left;
  const atRight = residual(right);
  if (atRight !== null && Math.abs(signedAngularDifferenceDeg(0, atRight)) < 1e-12) return right;
  for (let i = 0; i < 64 && right - left > toleranceMs; i++) {
    const mid = (left + right) / 2,
      r = residual(mid);
    if (r === null)
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        'Contact residual unavailable inside bracket.',
      );
    const y = signedAngularDifferenceDeg(0, r);
    if (x * y <= 0) right = mid;
    else {
      left = mid;
      x = y;
    }
  }
  return (left + right) / 2;
}
