import { expect, it } from 'vitest';
// @ts-expect-error Build tooling is deliberately JavaScript, outside the runtime API.
import { isLicenseAllowed, isWorkspaceLicenseAllowed } from '../../../scripts/license-policy.mjs';
it('requires all AND obligations and rejects copyleft even in disjunctions', () => {
  for (const s of [
    'MIT',
    'ISC',
    'Apache-2.0',
    'BSD-2-Clause',
    'BSD-3-Clause',
    '(MIT OR BSD-3-Clause)',
    'MIT AND BSD-3-Clause',
    'MIT AND ISC',
  ])
    expect(isLicenseAllowed(s), s).toBe(true);
  for (const s of [
    '',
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

it('separates development permissive licenses while rejecting copyleft in both scopes', () => {
  for (const license of [
    '0BSD',
    'BlueOak-1.0.0',
    'Python-2.0',
    'CC0-1.0',
  ]) {
    expect(isLicenseAllowed(license)).toBe(false);
    expect(isLicenseAllowed(license, 'development')).toBe(true);
  }
  for (const license of ['GPL-3.0-only', 'AGPL-3.0', 'LGPL-2.1', 'SSPL-1.0', 'MIT OR GPL-2.0']) {
    expect(isLicenseAllowed(license)).toBe(false);
    expect(isLicenseAllowed(license, 'development')).toBe(false);
  }
});

it('requires exact first-party dual licensing without admitting external copyleft', () => {
  expect(isWorkspaceLicenseAllowed('AGPL-3.0-only OR LicenseRef-DestinyCore-Commercial')).toBe(true);
  for (const license of ['MIT', 'AGPL-3.0-only', 'LicenseRef-DestinyCore-Commercial'])
    expect(isWorkspaceLicenseAllowed(license)).toBe(false);
  expect(isLicenseAllowed('AGPL-3.0-only OR LicenseRef-DestinyCore-Commercial')).toBe(false);
});
