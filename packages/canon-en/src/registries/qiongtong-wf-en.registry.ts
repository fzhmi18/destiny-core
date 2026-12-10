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

export const QIONGTONG_WOOD_FIRE_EN: Readonly<Record<string, CanonEntryEn>> = Object.fromEntries([
  // Jia Wood (12 months)
  qtEn(
    'jia_yin',
    'Jia Wood in Yin Month',
    'Early spring chill lingers; prioritize Bing Fire for warmth and Gui Water for root moisture.',
  ),
  qtEn(
    'jia_mao',
    'Jia Wood in Mao Month',
    'Peak spring blade; employ Geng Metal to prune excess vigor and Ding Fire to temper the blade.',
  ),
  qtEn(
    'jia_chen',
    'Jia Wood in Chen Month',
    'Waning spring wood over fertile earth; favor Geng Metal and Ding Fire to carve timber, or Ren Water if parched.',
  ),
  qtEn(
    'jia_si',
    'Jia Wood in Si Month',
    'Early summer heat; prioritize Gui Water to relieve dryness, assisted by Ding Fire and Geng Metal.',
  ),
  qtEn(
    'jia_wu',
    'Jia Wood in Wu Month',
    'Midsummer scorching wood; Gui Water dew is supreme to prevent scorching, supported by Geng and Ding.',
  ),
  qtEn(
    'jia_wei',
    'Jia Wood in Wei Month',
    'Parched late-summer soil; early half demands Gui Water, late half balances Geng Metal and Ding Fire.',
  ),
  qtEn(
    'jia_shen',
    'Jia Wood in Shen Month',
    'Autumn Geng Metal commands; combine Geng splitting and Ding forging to craft structural timber.',
  ),
  qtEn(
    'jia_you',
    'Jia Wood in You Month',
    'Orthodox autumn Metal; Ding Fire restrains excessive Metal while Geng and Bing provide balance and warmth.',
  ),
  qtEn(
    'jia_xu',
    'Jia Wood in Xu Month',
    'Dry autumn earth; use Jia Wood to loosen heavy soil, supported by Ding Fire, Geng Metal, and Gui Water.',
  ),
  qtEn(
    'jia_hai',
    'Jia Wood in Hai Month',
    'Surging early-winter water threatens floating wood; anchor with Wu Earth, warm with Bing, carve with Geng-Ding.',
  ),
  qtEn(
    'jia_zi',
    'Jia Wood in Zi Month',
    'Midwinter frozen timber; Ding and Bing Fire are essential for thawing, catalyzed by Geng splitting.',
  ),
  qtEn(
    'jia_chou',
    'Jia Wood in Chou Month',
    'Deep winter frost; Geng Metal splits Jia to kindle Ding Fire, while Bing Fire dispels icy dampness.',
  ),
  // Yi Wood (12 months)
  qtEn(
    'yi_yin',
    'Yi Wood in Yin Month',
    'Chilled spring vine; Bing Fire sunlight comes first to warm growth, with light Gui Water moisture.',
  ),
  qtEn(
    'yi_mao',
    'Yi Wood in Mao Month',
    'Thriving spring foliage; Bing Fire radiance and Gui Water dew bring flourishing elegance without Metal harm.',
  ),
  qtEn(
    'yi_chen',
    'Yi Wood in Chen Month',
    'Late spring garden; Gui Water nourishes roots first, followed by Bing sunlight and Wu Earth anchorage.',
  ),
  qtEn(
    'yi_si',
    'Yi Wood in Si Month',
    'Ascending summer heat; rely primarily on Gui Water rain to refresh delicate foliage.',
  ),
  qtEn(
    'yi_wu',
    'Yi Wood in Wu Month',
    'Midsummer drought; Gui Water is urgent to revive parched plants, paired with Bing Fire in balanced measure.',
  ),
  qtEn(
    'yi_wei',
    'Yi Wood in Wei Month',
    'Arid late-summer soil; prioritize Gui Water irrigation before introducing Bing Fire radiance.',
  ),
  qtEn(
    'yi_shen',
    'Yi Wood in Shen Month',
    'Sharp autumn Metal threatens vines; Bing Fire warms and tames Geng while Ji Earth cushions the roots.',
  ),
  qtEn(
    'yi_you',
    'Yi Wood in You Month',
    'Crisp mid-autumn; alternate Gui moisture before equinox and Bing warmth after equinox, ideally climbing Jia.',
  ),
  qtEn(
    'yi_xu',
    'Yi Wood in Xu Month',
    'Dry autumn earth depletes roots; Gui Water nourished by Xin Metal and supported by Jia vine-support excels.',
  ),
  qtEn(
    'yi_hai',
    'Yi Wood in Hai Month',
    'Cold surging water; rely on Bing Fire warmth and Wu Earth embankment to stabilize floating roots.',
  ),
  qtEn(
    'yi_zi',
    'Yi Wood in Zi Month',
    'Frozen midwinter flora; Bing Fire sunlight alone restores spring vitality; avoid icy Gui Water.',
  ),
  qtEn(
    'yi_chou',
    'Yi Wood in Chou Month',
    'Cold damp winter soil; dedicated Bing Fire thaws frozen roots and awakens latent growth.',
  ),
  // Bing Fire (12 months)
  qtEn(
    'bing_yin',
    'Bing Fire in Yin Month',
    'Rising spring sun; Ren Water reflection and Geng Metal source create luminous distinction.',
  ),
  qtEn(
    'bing_mao',
    'Bing Fire in Mao Month',
    'Bright spring radiance; Ren Water mirrors solar majesty, tempered by Wu Earth if water overflows.',
  ),
  qtEn(
    'bing_chen',
    'Bing Fire in Chen Month',
    'Temperate spring earth; Ren Water clarifies brilliance while Jia Wood prevents heavy soil from dimming light.',
  ),
  qtEn(
    'bing_si',
    'Bing Fire in Si Month',
    'Blazing summer establishment; Ren Water fed by Geng Metal cools excess heat into harmonious mastery.',
  ),
  qtEn(
    'bing_wu',
    'Bing Fire in Wu Month',
    'Zenith solar intensity; urgent Ren Water and Geng Metal source prevent scorching imbalance.',
  ),
  qtEn(
    'bing_wei',
    'Bing Fire in Wei Month',
    'Sultry late-summer haze; Ren Water and Geng Metal clear turbidity and refresh dry heat.',
  ),
  qtEn(
    'bing_shen',
    'Bing Fire in Shen Month',
    'Westward autumn sun; Ren Water reflection dignifies light while Wu Earth checks excess flooding.',
  ),
  qtEn(
    'bing_you',
    'Bing Fire in You Month',
    'Evening autumn glow; Ren or Gui Water polishes clarity when supported by sufficient natal warmth.',
  ),
  qtEn(
    'bing_xu',
    'Bing Fire in Xu Month',
    'Earth tomb dims solar brilliance; Jia Wood must first break heavy earth before Ren Water reflects light.',
  ),
  qtEn(
    'bing_hai',
    'Bing Fire in Hai Month',
    'Dominant winter water; Jia Wood transforms Seven Killings into fuel while Wu Earth contains overflow.',
  ),
  qtEn(
    'bing_zi',
    'Bing Fire in Zi Month',
    'Winter solstice sun; Jia Wood and Wu Earth protect weak flame, while strong charts still welcome Ren mirror.',
  ),
  qtEn(
    'bing_chou',
    'Bing Fire in Chou Month',
    'Post-snow winter sun; Ren Water clarity and Jia Wood earth-loosening restore bright warmth.',
  ),
  // Ding Fire (12 months)
  qtEn(
    'ding_yin',
    'Ding Fire in Yin Month',
    'Abundant spring wood; Geng Metal splits Jia timber so Ding hearth-fire burns steadily.',
  ),
  qtEn(
    'ding_mao',
    'Ding Fire in Mao Month',
    'Damp Yi Wood smothers flame; Geng Metal trims wet brush while Jia Wood supplies dry kindling.',
  ),
  qtEn(
    'ding_chen',
    'Ding Fire in Chen Month',
    'Damp earth drains flame; Jia Wood loosens soil and sustains Ding, assisted by Geng Metal.',
  ),
  qtEn(
    'ding_si',
    'Ding Fire in Si Month',
    'Robust furnace flame; Jia and Geng sustain purposeful forging while avoiding eclipse by Bing sun.',
  ),
  qtEn(
    'ding_wu',
    'Ding Fire in Wu Month',
    'Intense midsummer hearth; Ren and Geng regulate overheating, while Jia-Geng sustains weak roots.',
  ),
  qtEn(
    'ding_wei',
    'Ding Fire in Wei Month',
    'Receding late-summer warmth; Jia Wood fuels Ding and clears dry earth, aided by Ren and Geng.',
  ),
  qtEn(
    'ding_shen',
    'Ding Fire in Shen Month',
    'Autumn Metal abundance; Jia Wood and Geng Metal supply continuous fuel to forge fine instruments.',
  ),
  qtEn(
    'ding_you',
    'Ding Fire in You Month',
    'Clear autumn wealth; Jia-Geng kindling empowers Ding to refine Metal with crisp precision.',
  ),
  qtEn(
    'ding_xu',
    'Ding Fire in Xu Month',
    'Dry earth threatens to muffle flame; Jia Wood restrains Wu Earth and feeds Ding alongside Geng.',
  ),
  qtEn(
    'ding_hai',
    'Ding Fire in Hai Month',
    'Heavy winter officers; Jia Wood is supreme to bridge Water into Ding Fire, aided by Geng splitting.',
  ),
  qtEn(
    'ding_zi',
    'Ding Fire in Zi Month',
    'Cold winter starlight; Jia Wood kindling split by Geng Metal preserves vital warmth against frost.',
  ),
  qtEn(
    'ding_chou',
    'Ding Fire in Chou Month',
    'Frozen damp winter tomb; Jia Wood breaks chilled soil to feed Ding, backed by Geng and Bing.',
  ),
]);
