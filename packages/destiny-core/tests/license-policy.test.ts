import { expect, it } from 'vitest';
// @ts-expect-error Build tooling is deliberately JavaScript, outside the runtime API.
import { isLicenseAllowed } from '../../../scripts/license-policy.mjs';
it('requires all AND obligations and rejects copyleft even in disjunctions', () => {
  for (const s of ['MIT', 'ISC', 'Apache-2.0', '(MIT OR BSD-3-Clause)', 'MIT AND ISC'])
    expect(isLicenseAllowed(s), s).toBe(true);
  for (const s of [
    '',
    'BSD-3-Clause',
    'MIT AND BSD-3-Clause',
    'MIT OR GPL-3.0',
    '(MIT',
    'MIT garbage',
    'MIT OR',
    'MIT WITH BSD',
    'MIT; ISC',
    'LGPL-2.1-only',
  ])
    expect(isLicenseAllowed(s), s).toBe(false);
});
