export const workspaceLicense = 'AGPL-3.0-only OR LicenseRef-DestinyCore-Commercial';
export const isWorkspaceLicenseAllowed = (license) => license === workspaceLicense;
// Standard permissive commercial licenses cover official MCP SDK 1.32.2 dependencies.
// Copyleft remains prohibited by the explicit rejection below.
export const productionLicenses = ['MIT', 'ISC', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause'];
export const developmentLicenses = [
  ...productionLicenses,
  '0BSD',
  'BlueOak-1.0.0',
  'Python-2.0',
  'CC0-1.0',
];
/** Conservative SPDX subset: OR permits selection, AND requires every obligation. */
export function isLicenseAllowed(expression, scope = 'production') {
  const allowed = new Set(scope === 'development' ? developmentLicenses : productionLicenses);
  if (
    typeof expression !== 'string' ||
    /\b(?:A?GPL|LGPL|SSPL|CPAL|OSL|EUPL)(?:-|\b)/i.test(expression)
  )
    return false;
  const tokens = expression.match(/[A-Za-z0-9.+-]+|[()]/g) ?? [];
  if (tokens.join('') !== expression.replace(/\s/g, '') || !tokens.length) return false;
  let pos = 0;
  function atom() {
    const token = tokens[pos++];
    if (token !== '(') return allowed.has(token);
    const result = or();
    if (tokens[pos++] !== ')') throw new Error('Invalid SPDX parentheses.');
    return result;
  }
  function and() {
    let value = atom();
    while (tokens[pos] === 'AND') {
      pos++;
      const next = atom();
      value = value && next;
    }
    return value;
  }
  function or() {
    let value = and();
    while (tokens[pos] === 'OR') {
      pos++;
      const next = and();
      value = value || next;
    }
    return value;
  }
  try {
    const result = or();
    return pos === tokens.length && result;
  } catch {
    return false;
  }
}
