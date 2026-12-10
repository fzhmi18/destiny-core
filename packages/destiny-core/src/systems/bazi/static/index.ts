import type { ObservabilityLimitation } from '../../../types/index.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B3RelationsZuogongPayload,
  B4StrengthPayload,
  B5PatternPayload,
  B6UsefulGodPayload,
  B7ShenshaPayload,
  StaticDiagnosticFinding,
} from '../types.js';
import { evaluateAcademicMobilityDiagnostic, evaluateHealthDiagnostic } from './health-academic.js';
import { evaluateMarriageDiagnostic, evaluateRelativesDiagnostic } from './marriage-relatives.js';
import {
  evaluateCareerWealthDiagnostic,
  evaluatePersonalityDiagnostic,
} from './personality-career.js';

export interface BaziStaticDiagnosticsBundle {
  readonly personality: StaticDiagnosticFinding;
  readonly careerWealth: StaticDiagnosticFinding;
  readonly marriage: StaticDiagnosticFinding;
  readonly relatives: StaticDiagnosticFinding;
  readonly health: StaticDiagnosticFinding;
  readonly academicMobility: StaticDiagnosticFinding;
  readonly allFindings: readonly StaticDiagnosticFinding[];
  readonly limitations: readonly ObservabilityLimitation[];
}

export function evaluateAllBaziStaticDiagnostics(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b4: B4StrengthPayload;
  readonly b5: B5PatternPayload;
  readonly b6: B6UsefulGodPayload;
  readonly b7: B7ShenshaPayload;
}): BaziStaticDiagnosticsBundle {
  const personality = evaluatePersonalityDiagnostic(params);
  const careerWealth = evaluateCareerWealthDiagnostic(params);
  const marriage = evaluateMarriageDiagnostic(params);
  const relatives = evaluateRelativesDiagnostic(params);
  const { finding: health, medicalLimitation } = evaluateHealthDiagnostic(params);
  const academicMobility = evaluateAcademicMobilityDiagnostic(params);

  return {
    personality,
    careerWealth,
    marriage,
    relatives,
    health,
    academicMobility,
    allFindings: [personality, careerWealth, marriage, relatives, health, academicMobility],
    limitations: [medicalLimitation],
  };
}

export {
  evaluateAcademicMobilityDiagnostic,
  evaluateCareerWealthDiagnostic,
  evaluateHealthDiagnostic,
  evaluateMarriageDiagnostic,
  evaluatePersonalityDiagnostic,
  evaluateRelativesDiagnostic,
};
