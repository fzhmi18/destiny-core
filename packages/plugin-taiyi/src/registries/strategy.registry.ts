/** Modern operational states: explicit engineering priority, not a classical win probability. */
export const STRATEGY_STATES = [
  { state: 'confined', family: 'qiu', action: 'release_internal_deadlock' },
  { state: 'closed', family: 'siguodu', action: 'defer_initiative_and_reopen_routes' },
  { state: 'masked', family: 'yan', action: 'protect_core_position' },
  { state: 'clamped', family: 'tixie', action: 'break_flanking_dependency' },
  { state: 'pressured', family: 'po', action: 'reduce_internal_pressure' },
  { state: 'under_strike', family: 'ji', action: 'review_external_attack_surface' },
  { state: 'obstructed', family: 'guan', action: 'resolve_coordination_conflict' },
  { state: 'enclosed', family: 'siguogu', action: 'hold_and_review_enclosure' },
  { state: 'opposed', family: 'ge', action: 'review_opposing_positions' },
  { state: 'opposed', family: 'dui', action: 'review_opposing_positions' },
] as const;
