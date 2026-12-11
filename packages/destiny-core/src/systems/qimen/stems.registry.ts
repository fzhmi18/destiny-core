export type QimenPolarity = 'favorable' | 'adverse' | 'conditional' | 'restrained';
export interface QimenStemMeaning {
  readonly name: string;
  readonly polarity: QimenPolarity;
  readonly meaning: string;
}
/** Independently encoded facts from Qimen Zhigui v5, Shigan Keying.
 * Tongzong v1 / Yanbo supply cross-witnesses for named major formations.
 * Rows/columns Yi..Gui; Jia is a runtime xun-instrument alias, not a tenth instrument.
 */
const ROWS: readonly (readonly [string, QimenPolarity, string][])[] = [
  [
    ['sun_wonder_repeats', 'restrained', 'remain_still;avoid_seeking_rank'],
    ['wonders_generate_in_order', 'conditional', 'good_star:promotion;bad_star:separation'],
    ['wonders_assist', 'favorable', 'documents;cooperation'],
    ['yin_benefits_yang_harmed', 'conditional', 'bad_gate_pressure:wealth_loss'],
    ['sun_wonder_in_mist', 'adverse', 'obscurity;bad_gate_aggravates'],
    ['sun_wonder_punished', 'adverse', 'property_dispute;private_discord'],
    ['dragon_escapes', 'adverse', 'flight;loss_of_dependents'],
    ['sun_wonder_enters_earth', 'adverse', 'disorder;litigation'],
    ['canopy_dragon', 'favorable', 'retreat;concealment;avoid_danger'],
  ],
  [
    ['sun_moon_travel', 'favorable', 'public_and_private_plans'],
    ['moon_wonder_disorder', 'adverse', 'document_pressure;loss'],
    ['star_wonder_vermilion_bird', 'conditional', 'official_documents:favorable;ordinary:calm'],
    ['bird_enters_nest', 'favorable', 'clarity;undertakings'],
    ['fire_disorder_enters_punishment', 'conditional', 'gate_dependent;documents_obstructed'],
    ['fire_enters_venus', 'adverse', 'damage;theft;guest_withdraws'],
    ['plans_accomplished', 'favorable', 'plans_completed;illness_not_aggravated'],
    ['fire_enters_heaven_net', 'adverse', 'guest_disadvantage;disputes'],
    ['canopy_disorder', 'adverse', 'interference;repeated_setbacks'],
  ],
  [
    ['human_concealment', 'favorable', 'rank;marriage;wealth'],
    ['star_follows_moon', 'conditional', 'official:promotion;ordinary:joy_then_sorrow'],
    ['wonder_enters_great_yin', 'favorable', 'documents_arrive;joyful_plans'],
    ['dragon_turns_light', 'favorable', 'promotion;prosperity'],
    ['fire_enters_hook', 'adverse', 'private_grievance;enmity'],
    ['year_month_day_hour_obstruction', 'adverse', 'documents_blocked;traveler_returns'],
    ['bird_enters_prison', 'conditional', 'prisoner:release;official:loss_of_office'],
    ['five_spirits_combine', 'favorable', 'official_favor;fair_litigation'],
    ['bird_enters_river', 'adverse', 'messages_submerged;documents_silenced'],
  ],
  [
    ['dragon_unites_spirit', 'conditional', 'good_gate:benefit;bad_gate:harm'],
    ['dragon_returns', 'conditional', 'action_favorable;pressure_grave_punishment_reverses'],
    ['dragon_shines', 'conditional', 'rank_and_recognition;grave_pressure:dispute'],
    ['instruments_repeat', 'restrained', 'obstruction;stillness_favorable'],
    ['noble_enters_prison', 'adverse', 'public_and_private_obstruction'],
    ['chief_flies_palace', 'adverse', 'favorable_plans_fail;adversity_increases'],
    ['dragon_breaks_foot', 'conditional', 'good_gate_support:possible;bad_gate:loss'],
    ['dragon_enters_heaven_prison', 'adverse', 'yin_and_yang_undertakings_obstructed'],
    ['dragon_canopy', 'conditional', 'good_gate:benefit;bad_gate:discord'],
  ],
  [
    ['grave_spirit_obscured', 'restrained', 'concealment;withdrawal'],
    ['fire_disorder_earth_door', 'adverse', 'mutual_grievance;misconduct'],
    ['bird_enters_grave', 'conditional', 'documents_and_litigation:first_wrong_then_right'],
    ['dog_meets_dragon', 'conditional', 'good_gate:plans_succeed;bad_gate:futile'],
    ['earth_door_meets_ghost', 'adverse', 'illness_and_undertakings_unfavorable'],
    ['punishment_obstruction', 'adverse', 'first_mover_disadvantage;litigation'],
    ['wandering_soul_enters_grave', 'adverse', 'unsettled_ancestral_concerns'],
    ['earth_net_raised', 'adverse', 'concealed_affair;injury'],
    ['earth_punishment_dark_warrior', 'adverse', 'illness;imprisonment'],
  ],
  [
    ['venus_canopy_star', 'restrained', 'retreat_favorable;advance_adverse'],
    ['venus_enters_fire', 'conditional', 'guest_advance_favorable;host_loss'],
    ['pavilion_obstruction', 'conditional', 'private_affair:litigation;good_gate:rescue'],
    ['heavenly_noble_hidden_palace', 'adverse', 'undertakings_obstructed'],
    ['venus_punishment', 'adverse', 'severe_litigation_penalty'],
    ['venus_same_palace', 'adverse', 'official_setback;unexpected_conflict'],
    ['white_tiger_stem_obstruction', 'adverse', 'travel_and_transport_damage'],
    ['minor_obstruction', 'adverse', 'lost_route;messages_obstructed'],
    ['major_obstruction', 'adverse', 'travel_arrival;litigation_stops;birth_danger_symbol'],
  ],
  [
    ['white_tiger_rages', 'adverse', 'travel_loss;household_damage'],
    ['stem_combines_disorder', 'adverse', 'wealth_causes_litigation;weather_context'],
    ['prison_spirit_gets_wonder', 'favorable', 'trade_profit;amnesty'],
    ['trapped_dragon_harmed', 'adverse', 'legal_cost;rash_action_harm'],
    ['prison_self_punishment', 'adverse', 'betrayal;redress_obstructed'],
    ['white_tiger_exerts', 'adverse', 'mutual_conflict;withdrawal_advised'],
    ['heaven_court_repeats', 'conditional', 'public_abandoned;private_completed;legal_fault'],
    ['fierce_snake_prison', 'adverse', 'dispute;first_mover_loses_ground'],
    ['heaven_prison_canopy', 'adverse', 'confusion;movement_obstructed'],
  ],
  [
    ['small_snake', 'conditional', 'different_host_guest_roles;pregnancy_symbol'],
    ['water_snake_enters_fire', 'adverse', 'official_and_legal_obstruction'],
    ['stem_combines_snake_punishment', 'conditional', 'documents_entangled;role_dependent'],
    ['snake_becomes_dragon', 'favorable', 'advancement;birth_symbol'],
    ['snake_enters_prison', 'restrained', 'stay_still;litigation_disadvantage'],
    ['venus_captures_snake', 'favorable', 'fair_judgment;clarification'],
    ['snakes_entwine', 'adverse', 'deception;good_gate_does_not_remove'],
    ['snake_enters_earth_net', 'conditional', 'entanglement;good_star_and_gate:relief'],
    ['hidden_household_scandal', 'conditional', 'scandal_symbol;good_star_and_gate:reversal'],
  ],
  [
    ['canopy_star', 'favorable', 'official_rank;ordinary_calm'],
    ['canopy_disorder_master', 'favorable', 'recognition_by_superiors'],
    ['snake_twists', 'adverse', 'document_litigation;fire_symbol'],
    ['heavenly_noble_unites', 'conditional', 'marriage_wealth;bad_gate_pressure:litigation'],
    ['canopy_earth_door', 'restrained', 'messages_blocked;concealment_favorable'],
    ['venus_enters_net', 'conditional', 'forceful_litigation_settled'],
    ['net_covers_heaven_prison', 'adverse', 'litigation_and_illness_obstruction'],
    ['snake_returns', 'adverse', 'repeated_union;instability'],
    ['heaven_net_four_sides', 'adverse', 'lost_companion;illness_and_litigation_harm'],
  ],
];
export const QIMEN_EFFECTIVE_STEMS: readonly QimenStemMeaning[] = ROWS.flatMap((row) =>
  row.map(([name, polarity, meaning]) => ({ name, polarity, meaning })),
);
