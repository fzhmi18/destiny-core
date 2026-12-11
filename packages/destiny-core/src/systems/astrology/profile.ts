export interface AstrologyRuleProfile {
  readonly zodiac: 'tropical' | 'sidereal_lahiri' | 'sidereal_fagan_bradley';
  readonly houseSystem: 'placidus' | 'whole_sign' | 'koch' | 'equal' | 'porphyry';
  readonly polarFallback: 'porphyry' | 'whole_sign';
  readonly school: 'modern' | 'traditional_hellenistic';
  readonly orbMode: 'modern' | 'moiety';
  readonly nodeMode: 'true' | 'mean';
  readonly stationaryThreshold: number;
}
export const DEFAULT_ASTROLOGY_PROFILE: AstrologyRuleProfile = {
  zodiac: 'tropical',
  houseSystem: 'placidus',
  polarFallback: 'porphyry',
  school: 'modern',
  orbMode: 'modern',
  nodeMode: 'true',
  stationaryThreshold: 0.01,
};
export const mod360 = (n: number) => ((n % 360) + 360) % 360;
export const signedAngle = (n: number) => mod360(n + 180) - 180;
export const angularDistance = (a: number, b: number) => Math.abs(signedAngle(a - b));
