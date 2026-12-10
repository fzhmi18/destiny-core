import type { ClauseKey } from 'destiny-core/types';
import type { CanonEntryEn } from '../index.js';

function qtEn(key: string, termEn: string, summaryEn: string): readonly [string, CanonEntryEn] {
  const clauseKey = `bazi:qiongtong.${key}` as ClauseKey;
  return [
    clauseKey,
    {
      clauseKey,
      sourceWorkEn: 'Exhaustive Treasury of Elemental Mastery (Qiongtong Baojian)',
      publicDomainVerified: true,
      termEn,
      summaryEn,
    },
  ];
}

export const QIONGTONG_EARTH_METAL_WATER_EN: Readonly<Record<string, CanonEntryEn>> =
  Object.fromEntries([
    // Wu Earth (12 months)
    qtEn(
      'wu_yin',
      'Wu Earth in Yin Month',
      'Chilled mountain earth needs Bing warmth first, Jia cultivation second, and Gui moisture third.',
    ),
    qtEn(
      'wu_mao',
      'Wu Earth in Mao Month',
      'Spring Wood pressure; Bing Fire transforms pressure into warmth, complemented by Jia and Gui.',
    ),
    qtEn(
      'wu_chen',
      'Wu Earth in Chen Month',
      'Thick spring levee; Jia Wood loosens dense soil first, followed by Bing warmth and Gui rain.',
    ),
    qtEn(
      'wu_si',
      'Wu Earth in Si Month',
      'Warm dry highland; Jia Wood opens structure while Gui Water and Bing Fire balance vitality.',
    ),
    qtEn(
      'wu_wu',
      'Wu Earth in Wu Month',
      'Parched summer rock; urgent Ren Water cools and irrigates, assisted by Jia Wood cultivation.',
    ),
    qtEn(
      'wu_wei',
      'Wu Earth in Wei Month',
      'Arid late-summer plateau; Gui Water moisture is indispensable alongside Bing and Jia.',
    ),
    qtEn(
      'wu_shen',
      'Wu Earth in Shen Month',
      'Cooling autumn output; Bing Fire restores warmth while Gui Water and Jia Wood add productivity.',
    ),
    qtEn(
      'wu_you',
      'Wu Earth in You Month',
      'Metal drains earth vigor; Bing Fire sun-warms chilled terrain while Gui Water maintains fertility.',
    ),
    qtEn(
      'wu_xu',
      'Wu Earth in Xu Month',
      'Dense dry autumn mountain; Jia Wood breaks stagnation first, then Gui Water moistens dryness.',
    ),
    qtEn(
      'wu_hai',
      'Wu Earth in Hai Month',
      'Cold surging winter river; Jia Wood and Bing Fire together stabilize and warm Wu embankment.',
    ),
    qtEn(
      'wu_zi',
      'Wu Earth in Zi Month',
      'Frozen winter terrain; Bing Fire is paramount to thaw frozen earth, assisted by Jia Wood.',
    ),
    qtEn(
      'wu_chou',
      'Wu Earth in Chou Month',
      'Icy damp winter soil; Bing Fire sunlight and Jia Wood loosening awaken dormant strength.',
    ),
    // Ji Earth (12 months)
    qtEn(
      'ji_yin',
      'Ji Earth in Yin Month',
      'Chilled spring farmland; Bing Fire thaws frost first, while Geng trims excess Jia Wood if needed.',
    ),
    qtEn(
      'ji_mao',
      'Ji Earth in Mao Month',
      'Vigorous spring shoots; Bing Fire transforms pressure and Gui Water nourishes fertile fields.',
    ),
    qtEn(
      'ji_chen',
      'Ji Earth in Chen Month',
      'Moist spring soil; Bing sun warms first, Gui rain irrigates second, and Jia plows thick earth.',
    ),
    qtEn(
      'ji_si',
      'Ji Earth in Si Month',
      'Parched early-summer field; Gui Water rain and Bing sunlight must cooperate for fruitful growth.',
    ),
    qtEn(
      'ji_wu',
      'Ji Earth in Wu Month',
      'Scorched midsummer crops; Gui Water irrigation backed by Xin Metal source is top priority.',
    ),
    qtEn(
      'ji_wei',
      'Ji Earth in Wei Month',
      'Dry late-summer soil; apply Gui Water moisture first before adding Bing Fire warmth.',
    ),
    qtEn(
      'ji_shen',
      'Ji Earth in Shen Month',
      'Cool autumn harvest drains soil; Bing Fire warms earth and Gui Water sustains gentle moisture.',
    ),
    qtEn(
      'ji_you',
      'Ji Earth in You Month',
      'Crisp autumn output; dual exposure of Bing sun and Gui dew yields refined prosperity.',
    ),
    qtEn(
      'ji_xu',
      'Ji Earth in Xu Month',
      'Heavy dry autumn earth; Jia Wood loosens compact soil before Bing and Gui harmonize climate.',
    ),
    qtEn(
      'ji_hai',
      'Ji Earth in Hai Month',
      'Waterlogged cold field; Bing Fire dries and warms mud while Wu Earth dikes excess water.',
    ),
    qtEn(
      'ji_zi',
      'Ji Earth in Zi Month',
      'Frozen winter marsh; Bing Fire warmth is vital, with Wu Earth guarding against flooding.',
    ),
    qtEn(
      'ji_chou',
      'Ji Earth in Chou Month',
      'Icy winter clay; dedicated Bing Fire thaws frozen ground, supported by Jia Wood fuel.',
    ),
    // Geng Metal (12 months)
    qtEn(
      'geng_yin',
      'Geng Metal in Yin Month',
      'Spring Wood dulls raw ore; Wu Earth supports or Bing-Jia-Ding smelts Metal into tools.',
    ),
    qtEn(
      'geng_mao',
      'Geng Metal in Mao Month',
      'Hidden Metal facing lush Wood; Ding Fire forges ore with Jia fuel and Geng assistance.',
    ),
    qtEn(
      'geng_chen',
      'Geng Metal in Chen Month',
      'Heavy damp earth buries ore; Jia Wood clears overburden first, then Ding forges Metal.',
    ),
    qtEn(
      'geng_si',
      'Geng Metal in Si Month',
      'Rising summer furnace; Ren Water quenches excess heat before Ding and Bing refine structure.',
    ),
    qtEn(
      'geng_wu',
      'Geng Metal in Wu Month',
      'Melting midsummer heat; Ren Water backed by Geng-Xin source rescues Metal from over-smelting.',
    ),
    qtEn(
      'geng_wei',
      'Geng Metal in Wei Month',
      'Brittle dry-earth heat; Ding Fire and Jia Wood shape ore while Ren Water relieves dryness.',
    ),
    qtEn(
      'geng_shen',
      'Geng Metal in Shen Month',
      'Peak autumn raw steel; dedicated Ding Fire fueled by Jia Wood forges noble blades.',
    ),
    qtEn(
      'geng_you',
      'Geng Metal in You Month',
      'Sharp autumn blade; Ding Fire and Jia Wood temper fierce edge, softened by mild Bing warmth.',
    ),
    qtEn(
      'geng_xu',
      'Geng Metal in Xu Month',
      'Thick dry earth buries Metal; Jia Wood breaks soil cover and Ren Water washes the blade clean.',
    ),
    qtEn(
      'geng_hai',
      'Geng Metal in Hai Month',
      'Chilled water-cooled steel; Ding forging and Bing warming prevent brittle winter cold.',
    ),
    qtEn(
      'geng_zi',
      'Geng Metal in Zi Month',
      'Freezing winter output; Ding Fire and Jia Wood forge and warm, assisted by Bing sunlight.',
    ),
    qtEn(
      'geng_chou',
      'Geng Metal in Chou Month',
      'Frozen mud tomb buries ore; Bing Fire thaws first, then Ding and Jia smelt clean form.',
    ),
    // Xin Metal (12 months)
    qtEn(
      'xin_yin',
      'Xin Metal in Yin Month',
      'Delicate gem in early spring; Ji Earth nurtures and Ren Water polishes luster.',
    ),
    qtEn(
      'xin_mao',
      'Xin Metal in Mao Month',
      'Gentle spring breeze; Ren Water washes jewelry bright while avoiding burial by heavy Earth.',
    ),
    qtEn(
      'xin_chen',
      'Xin Metal in Chen Month',
      'Thick moist earth clouds gem; Ren Water rinses silt and Jia Wood clears excess soil.',
    ),
    qtEn(
      'xin_si',
      'Xin Metal in Si Month',
      'Searing summer fire threatens jewelry; Ren and Gui Water cool and protect delicate sheen.',
    ),
    qtEn(
      'xin_wu',
      'Xin Metal in Wu Month',
      'Fierce midsummer heat; Ren Water and moist Ji Earth shield fine Metal from scorching.',
    ),
    qtEn(
      'xin_wei',
      'Xin Metal in Wei Month',
      'Parched soil embrittles gem; Ren Water moistens dryness with Geng support and Jia loosening.',
    ),
    qtEn(
      'xin_shen',
      'Xin Metal in Shen Month',
      'Crisp autumn brilliance; Ren Water polishes Metal-Water clarity while Jia checks excess soil.',
    ),
    qtEn(
      'xin_you',
      'Xin Metal in You Month',
      'Pure autumn jewel; Ren Water rinsing creates crystal elegance when kept free of muddy Earth.',
    ),
    qtEn(
      'xin_xu',
      'Xin Metal in Xu Month',
      'Dry heavy earth buries Xin; Ren Water washes dust and Jia Wood restrains thick Xu soil.',
    ),
    qtEn(
      'xin_hai',
      'Xin Metal in Hai Month',
      'Chilled Metal-Water flow; Ren preserves clarity while Bing Fire warms winter chill.',
    ),
    qtEn(
      'xin_zi',
      'Xin Metal in Zi Month',
      'Freezing winter stream; Bing Fire sun-warmth is essential alongside Ren clarity and Wu dikes.',
    ),
    qtEn(
      'xin_chou',
      'Xin Metal in Chou Month',
      'Icy mud obscures gem; Bing Fire thaws frost first, then Ren Water polishes radiance.',
    ),
    // Ren Water (12 months)
    qtEn(
      'ren_yin',
      'Ren Water in Yin Month',
      'Broad spring current drains into wood; Geng renews source, Bing warms, and Wu guides flow.',
    ),
    qtEn(
      'ren_mao',
      'Ren Water in Mao Month',
      'Lush wood drains river; Wu Earth shapes banks while Xin and Geng replenish headwaters.',
    ),
    qtEn(
      'ren_chen',
      'Ren Water in Chen Month',
      'Heavy reservoir earth; Jia Wood dredges excess silt while Geng Metal sustains upstream flow.',
    ),
    qtEn(
      'ren_si',
      'Ren Water in Si Month',
      'Evaporating early-summer heat; Ren-Gui peers and Xin-Geng Metal replenish depleted water.',
    ),
    qtEn(
      'ren_wu',
      'Ren Water in Wu Month',
      'Blazing midsummer drought; Gui Water and Geng-Xin Metal form a vital cooling spring.',
    ),
    qtEn(
      'ren_wei',
      'Ren Water in Wei Month',
      'Arid earth absorbs river; Xin Metal renews source and Jia Wood clears dry earthen blockage.',
    ),
    qtEn(
      'ren_shen',
      'Ren Water in Shen Month',
      'Surging autumn headwaters; Wu Earth levees channel mighty flow, supported by Ding Fire.',
    ),
    qtEn(
      'ren_you',
      'Ren Water in You Month',
      'Crystal Metal-Water clarity; Jia Wood vents brilliance cleanly when unclouded by heavy Earth.',
    ),
    qtEn(
      'ren_xu',
      'Ren Water in Xu Month',
      'High dry autumn banks; Jia Wood restrains excess Wu Earth while Bing warms the horizon.',
    ),
    qtEn(
      'ren_hai',
      'Ren Water in Hai Month',
      'Torrential winter river; Wu Earth embankment and Bing Fire warmth tame boundless waters.',
    ),
    qtEn(
      'ren_zi',
      'Ren Water in Zi Month',
      'Icy midwinter flood; Wu Earth levees and Bing Fire thaw must unite for grand achievement.',
    ),
    qtEn(
      'ren_chou',
      'Ren Water in Chou Month',
      'Frozen riverbed; Bing Fire melts ice first, aided by Jia Wood loosening frozen banks.',
    ),
    // Gui Water (12 months)
    qtEn(
      'gui_yin',
      'Gui Water in Yin Month',
      'Spring mist feeds budding wood; Xin Metal replenishes dew while Bing Fire warms chill.',
    ),
    qtEn(
      'gui_mao',
      'Gui Water in Mao Month',
      'Gentle rain expended on blossoms; Geng and Xin Metal sustain continuous clear source.',
    ),
    qtEn(
      'gui_chen',
      'Gui Water in Chen Month',
      'Temperate spring mist; Bing sunlight warms dampness while Xin Metal and Jia Wood balance flow.',
    ),
    qtEn(
      'gui_si',
      'Gui Water in Si Month',
      'Summer heat dries dew; Xin and Geng Metal source paired with Ren peer preserves moisture.',
    ),
    qtEn(
      'gui_wu',
      'Gui Water in Wu Month',
      'Rootless midsummer vapor; Geng-Xin Metal and Ren-Gui peers must unite to prevent evaporation.',
    ),
    qtEn(
      'gui_wei',
      'Gui Water in Wei Month',
      'Parched late-summer soil; Geng-Xin Metal source and Ren-Gui support restore vital dew.',
    ),
    qtEn(
      'gui_shen',
      'Gui Water in Shen Month',
      'Abundant Geng Metal source; Ding Fire refines rigid Geng so clear water flows smoothly.',
    ),
    qtEn(
      'gui_you',
      'Gui Water in You Month',
      'Luminous Xin Metal source; pair Xin clarity with gentle Bing warmth for refined harmony.',
    ),
    qtEn(
      'gui_xu',
      'Gui Water in Xu Month',
      'Arid earth suppresses dew; Xin Metal renews water and Jia Wood restrains heavy Wu Earth.',
    ),
    qtEn(
      'gui_hai',
      'Gui Water in Hai Month',
      'Cold surging winter rain; Wu and Ding check overflow, or Geng-Xin supports if wood drains water.',
    ),
    qtEn(
      'gui_zi',
      'Gui Water in Zi Month',
      'Frozen winter icicles; Bing Fire sunlight is supreme to melt ice into life-giving rain.',
    ),
    qtEn(
      'gui_chou',
      'Gui Water in Chou Month',
      'Snowbound winter frost; Bing and Ding Fire thaw frozen moisture while Wu checks excess flood.',
    ),
  ]);
