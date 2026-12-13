import type { Mansion28Descriptor } from 'destiny-core/primitives';

const STARS: Readonly<Record<string, readonly [string, string]>> = {
  sun: ['The Sun', 'visibility, authority and public purpose'],
  moon: ['The Moon', 'receptivity, nourishment and changing circumstances'],
  jupiter: ['Jupiter', 'growth, ethical judgment and patronage through Wood symbolism'],
  mars: ['Mars', 'initiative, confrontation and urgency through Fire symbolism'],
  saturn: ['Saturn', 'boundaries, endurance and consolidation through Earth symbolism'],
  venus: ['Venus', 'discernment, refinement and agreements through Metal symbolism'],
  mercury: ['Mercury', 'communication, adaptability and exchange through Water symbolism'],
  rahu: ['Rahu', 'eclipsing, entanglement and intensified attachments'],
  ketu: ['Ketu', 'separation, interruption and release'],
  yuebei: ['Yuebei', 'disruption and concealed tensions in the lunar-apogee tradition'],
  ziqi: [
    'Ziqi',
    'support, cultivation and auspicious assistance in the surplus-luminary tradition',
  ],
};
const PALACES: Readonly<Record<string, string>> = {
  life: 'identity, vitality and the overall orientation of the native',
  wealth: 'resources, income and the stewardship of possessions',
  siblings: 'siblings, peers and cooperation among equals',
  property: 'dwelling, land, household continuity and inherited foundations',
  children: 'children, creative production and continuity across generations',
  servants: 'assistants, dependants and the organization of practical support',
  spouse: 'marriage, partnership and reciprocal obligations',
  illness: 'traditional vulnerability symbolism and bodily maintenance',
  travel: 'journeys, relocation and encounters beyond familiar surroundings',
  career: 'office, vocation, responsibility and public standing',
  fortune: 'inner contentment, leisure and the enjoyment of accumulated support',
  appearance: 'outward presentation, physical bearing and the visible persona',
};
const GROUPS = {
  east_azure: 'eastern Azure Dragon quarter',
  north_tortoise: 'northern Black Tortoise quarter',
  west_tiger: 'western White Tiger quarter',
  south_bird: 'southern Vermilion Bird quarter',
};
const LUMINARIES = {
  wood: 'Wood, emphasizing growth and extension under Jupiter',
  metal: 'Metal, emphasizing definition and restraint under Venus',
  earth: 'Earth, emphasizing stability and containment under Saturn',
  sun: 'the Sun, emphasizing illumination and visible authority',
  moon: 'the Moon, emphasizing receptivity and cyclical change',
  fire: 'Fire, emphasizing activation and intensity under Mars',
  water: 'Water, emphasizing circulation and adaptability under Mercury',
};
const MANSION_NAMES: Readonly<Record<string, string>> = {
  jiao: 'Horn',
  kang: 'Neck',
  di: 'Root',
  fang: 'Room',
  xin: 'Heart',
  wei_east: 'Tail',
  ji: 'Winnowing Basket',
  dou: 'Dipper',
  niu: 'Ox',
  nv: 'Girl',
  xu_north: 'Emptiness',
  wei_north: 'Rooftop',
  shi: 'Encampment',
  bi_north: 'Wall',
  kui: 'Legs',
  lou: 'Bond',
  wei_west: 'Stomach',
  mao: 'Hairy Head',
  bi_west: 'Net',
  zui: 'Turtle Beak',
  shen: 'Three Stars',
  jing: 'Well',
  gui: 'Ghosts',
  liu: 'Willow',
  xing: 'Star',
  zhang: 'Extended Net',
  yi: 'Wings',
  zhen: 'Chariot',
};

export function palaceSummary(star: string, palace: string): string {
  const [name, symbolism] = STARS[star] ?? [star, 'its configured symbolic role'];
  return `${name} in the ${palace} palace brings ${symbolism} into the domain of ${PALACES[palace]}. Read this combination alongside the palace ruler, occupants and directed elemental relations; it is a structural interpretation, not an event forecast.`;
}

export function mansionSummary(star: string, mansion: Mansion28Descriptor): string {
  const [name, symbolism] = STARS[star] ?? [star, 'its configured symbolic role'];
  return `${name} in ${MANSION_NAMES[mansion.code]} (${mansion.code}) occupies the ${GROUPS[mansion.group]}. This mansion is assigned to ${LUMINARIES[mansion.luminary]}; compare that governing quality with ${symbolism}. Establish the placement from calibrated boundaries before interpreting the combination; neither symbolic affinity nor location alone establishes a life event.`;
}
