import { DestinyValidationError } from '../types/errors.js';
import type { RuleProfile } from '../types/index.js';
import type { Phase3Systems } from './phase3.types.js';
export function resolveLegacyProfiles(
  systems: Phase3Systems,
  legacy: RuleProfile['qimen'],
): Phase3Systems {
  if (!systems.qimen) return systems;
  if (legacy.juMethod === 'yinpan' && !systems.qimen.bureauMethod)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'yinpan is not supported by Phase 3.');
  const bureauMethod = legacy.juMethod === 'yinpan' ? 'chaibu' : legacy.juMethod;
  return {
    ...systems,
    qimen: {
      bureauMethod,
      plateMethod: legacy.panStyle === 'feipan' ? 'feipan' : 'zhuanpan',
      ...systems.qimen,
    },
  };
}
