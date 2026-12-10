import type { ClauseKey } from 'destiny-core/types';
import type { CanonEntryEn } from '../index.js';

function jzEn(key: string, labelEn: string, summaryEn: string): readonly [string, CanonEntryEn] {
  const clauseKey = `bazi:sanming.jiazi.${key}` as ClauseKey;
  return [
    clauseKey,
    {
      clauseKey,
      sourceWorkEn: 'Compendium of Three Destinies (Sanming Tonghui)',
      publicDomainVerified: true,
      termEn: `${labelEn} Day Pillar`,
      summaryEn,
    },
  ];
}

export const SANMING_JIAZI_60_EN: Readonly<Record<string, CanonEntryEn>> = Object.fromEntries([
  jzEn(
    'jia_zi',
    'Jia-Zi',
    'Sits on Direct Seal bath stage (Sea-Gold Nayin); scholarly poise thriving with Fire warmth in cold months.',
  ),
  jzEn(
    'yi_chou',
    'Yi-Chou',
    'Sits on Indirect-Wealth Metal vault in moist earth; quiet perseverance prospering under Bing warmth.',
  ),
  jzEn(
    'bing_yin',
    'Bing-Yin',
    'Sits on Changsheng Indirect Seal (Furnace-Fire Nayin); energetic integrity elevated by Ren-Geng clarity.',
  ),
  jzEn(
    'ding_mao',
    'Ding-Mao',
    'Sits on Indirect Seal (Furnace-Fire Nayin); perceptive mind shining when Geng trims wet brush for Jia fuel.',
  ),
  jzEn(
    'wu_chen',
    'Wu-Chen',
    'Sits on Peer Water-Wealth reservoir (Forest-Wood Nayin); grounded gravitas unlocked by Jia cultivation and Bing sun.',
  ),
  jzEn(
    'ji_si',
    'Ji-Si',
    'Sits on Peak Direct Seal (Forest-Wood Nayin); strong credentials flourishing when cooled by Gui rain.',
  ),
  jzEn(
    'geng_wu',
    'Geng-Wu',
    'Sits on Direct Officer forge (Roadside-Earth Nayin); disciplined steel refined by autumn Wood-Fire balance.',
  ),
  jzEn(
    'xin_wei',
    'Xin-Wei',
    'Sits on Indirect-Seal Wood-Wealth vault; composed stewardship polished by Ren Water irrigation.',
  ),
  jzEn(
    'ren_shen',
    'Ren-Shen',
    'Sits on Changsheng Indirect Seal (Sword-Edge Metal Nayin); strategic fluidity channeled by Wu levees and Bing sun.',
  ),
  jzEn(
    'gui_you',
    'Gui-You',
    'Sits on clear Indirect Seal (Sword-Edge Metal Nayin); lucid discernment warmed gently by Bing-Ding Wealth.',
  ),
  jzEn(
    'jia_xu',
    'Jia-Xu',
    'Sits on Indirect-Wealth Fire-Output vault; pragmatic commercial sense thriving with Gui moisture.',
  ),
  jzEn(
    'yi_hai',
    'Yi-Hai',
    'Sits on nourishing Direct Seal (Hilltop-Fire Nayin); adaptable wisdom flourishing under Bing Fire sunlight.',
  ),
  jzEn(
    'bing_zi',
    'Bing-Zi',
    'Sits on Direct Officer conception stage (Stream-Water Nayin); upright agility bolstered by Wood-Fire roots.',
  ),
  jzEn(
    'ding_chou',
    'Ding-Chou',
    'Sits on Eating-God Metal-Wealth vault; patient craftsmanship awakened by Jia earth-loosening and warmth.',
  ),
  jzEn(
    'wu_yin',
    'Wu-Yin',
    'Sits on Changsheng Seven Killings with hidden Seal; bold leadership harmonized by Bing transformation.',
  ),
  jzEn(
    'ji_mao',
    'Ji-Mao',
    'Sits on focused Seven Killings (City-Wall Earth Nayin); vigilant discipline stabilized by Bing-Ding Seal.',
  ),
  jzEn(
    'geng_chen',
    'Geng-Chen',
    'Kuigang pillar sitting on Indirect Seal reservoir; commanding resolve forged by Jia loosening and Ding flame.',
  ),
  jzEn(
    'xin_si',
    'Xin-Si',
    'Sits on Direct Officer and Seal (White-Wax Metal Nayin); poised dignity refreshed by Ren Water.',
  ),
  jzEn(
    'ren_wu',
    'Ren-Wu',
    'Sits on combined Direct Wealth and Direct Officer; agile resource-authority synergy when well-rooted.',
  ),
  jzEn(
    'gui_wei',
    'Gui-Wei',
    'Sits on Seven-Killings dry vault (Willow-Wood Nayin); thoughtful caution nourished by Xin Metal source.',
  ),
  jzEn(
    'jia_shen',
    'Jia-Shen',
    'Sits on Seven Killings with hidden Water Seal; resilient renewal forged through decisive action.',
  ),
  jzEn(
    'yi_you',
    'Yi-You',
    'Sits on concentrated Seven Killings (Spring-Water Nayin); principled grit dignified by Fire restraint or Seal.',
  ),
  jzEn(
    'bing_xu',
    'Bing-Xu',
    'Sits on Eating-God Fire vault (Rooftop-Earth Nayin); broad-minded reliability clarified by Jia and Ren.',
  ),
  jzEn(
    'ding_hai',
    'Ding-Hai',
    'Sits on Direct Officer and Direct Seal nobleman; scholarly integrity thriving with Wood-Fire support.',
  ),
  jzEn(
    'wu_zi',
    'Wu-Zi',
    'Sits on Direct Wealth (Thunderbolt-Fire Nayin); astute financial calculation prospering with solid Fire-Earth roots.',
  ),
  jzEn(
    'ji_chou',
    'Ji-Chou',
    'Sits on Peer Metal-Output vault; steadfast diligence rewarded when Bing Fire warms damp winter earth.',
  ),
  jzEn(
    'geng_yin',
    'Geng-Yin',
    'Sits on Indirect Wealth and Seven Killings (Pine-Wood Nayin); enterprising boldness shaped by Ding forge.',
  ),
  jzEn(
    'xin_mao',
    'Xin-Mao',
    'Sits on Indirect Wealth (Pine-Wood Nayin); refined judgment requiring peer/seal roots and Ren rinsing.',
  ),
  jzEn(
    'ren_chen',
    'Ren-Chen',
    'Kuigang pillar sitting on Water reservoir and Killings; grand strategic sweep tamed by Jia or Bing-Wu.',
  ),
  jzEn(
    'gui_si',
    'Gui-Si',
    'Sits on combined Wealth, Officer, and Seal nobleman; versatile executive poise when self is supported.',
  ),
  jzEn(
    'jia_wu',
    'Jia-Wu',
    'Sits on Hurting Officer generating Wealth (Sand-Metal Nayin); inventive commercial flair needing Gui moisture.',
  ),
  jzEn(
    'yi_wei',
    'Yi-Wei',
    'Sits on Indirect-Wealth Wood root-vault; enduring domestic and financial tenacity refreshed by Gui dew.',
  ),
  jzEn(
    'bing_shen',
    'Bing-Shen',
    'Sits on Indirect Wealth and hidden Water Killings; swift adaptability anchored by Jia Wood and Ren clarity.',
  ),
  jzEn(
    'ding_you',
    'Ding-You',
    'Sits on Changsheng Indirect Wealth nobleman; cultured rapport sustained by Jia-Geng kindling.',
  ),
  jzEn(
    'wu_xu',
    'Wu-Xu',
    'Kuigang pillar sitting on solid highland Fire-vault; unwavering conviction opened by Jia and moistened by Gui.',
  ),
  jzEn(
    'ji_hai',
    'Ji-Hai',
    'Sits on Direct Wealth generating Direct Officer; conscientious stewardship elevated by Bing warmth.',
  ),
  jzEn(
    'geng_zi',
    'Geng-Zi',
    'Sits on crisp Hurting Officer (Wall-Earth Nayin); sharp technical brilliance demanding Ding-Jia-Bing warmth.',
  ),
  jzEn(
    'xin_chou',
    'Xin-Chou',
    'Sits on Indirect-Seal Metal vault; methodical precision illuminated by Bing thaw and Ren rinsing.',
  ),
  jzEn(
    'ren_yin',
    'Ren-Yin',
    'Sits on Eating God generating Indirect Wealth; generous commercial vision backed by Geng Metal headwaters.',
  ),
  jzEn(
    'gui_mao',
    'Gui-Mao',
    'Sits on Changsheng Eating God nobleman; cordial creativity prospering with Geng-Xin Metal nourishment.',
  ),
  jzEn(
    'jia_chen',
    'Jia-Chen',
    'Sits on Indirect Wealth and moist root reservoir; inclusive leadership elevated by Bing sun or Geng-Ding.',
  ),
  jzEn(
    'yi_si',
    'Yi-Si',
    'Sits on Hurting Officer, Wealth, and Officer carriage; agile versatility cooled by Gui rain.',
  ),
  jzEn(
    'bing_wu',
    'Bing-Wu',
    'Sits on Peak Yang Blade (Sky-River Water Nayin); charismatic intensity requiring Ren-Geng cooling balance.',
  ),
  jzEn(
    'ding_wei',
    'Ding-Wei',
    'Sits on Eating God and residual Wood root; composed craftsmanship thriving with Jia Wood and Ren moisture.',
  ),
  jzEn(
    'wu_shen',
    'Wu-Shen',
    'Sits on Eating God generating Indirect Wealth; fluent commercial execution warmed by Bing Fire.',
  ),
  jzEn(
    'ji_you',
    'Ji-You',
    'Sits on Changsheng Eating God (Post-Road Earth Nayin); trustworthy refinement flourishing with Bing-Gui harmony.',
  ),
  jzEn(
    'geng_xu',
    'Geng-Xu',
    'Kuigang pillar sitting on dry Seal-Officer vault; principled authority sharpened by Jia loosening and Ren wash.',
  ),
  jzEn(
    'xin_hai',
    'Xin-Hai',
    'Sits on luminous Hurting Officer (Hairpin-Metal Nayin); sparkling insight dignified by Bing Officer warmth.',
  ),
  jzEn(
    'ren_zi',
    'Ren-Zi',
    'Sits on Peak Yang Blade (Mulberry-Wood Nayin); fearless momentum demanding Wu Earth levees and Bing thaw.',
  ),
  jzEn(
    'gui_chou',
    'Gui-Chou',
    'Sits on Seven-Killings icy vault; quiet resilience awakened by Bing solar warmth.',
  ),
  jzEn(
    'jia_yin',
    'Jia-Yin',
    'Sits on Thriving Lu root (Great-Stream Water Nayin); self-reliant pillar timber thriving with Bing-Gui or Geng-Ding.',
  ),
  jzEn(
    'yi_mao',
    'Yi-Mao',
    'Sits on Thriving Lu grove (Great-Stream Water Nayin); supple strength radiant under Bing sun and Gui dew.',
  ),
  jzEn(
    'bing_chen',
    'Bing-Chen',
    'Sits on Eating God and Officer reservoir (Sand-Earth Nayin); magnanimous poise clarified by Ren and Jia.',
  ),
  jzEn(
    'ding_si',
    'Ding-Si',
    'Sits on Peak Rob-Wealth furnace (Sand-Earth Nayin); ardent drive channeled through Jia-Geng forging or Ren.',
  ),
  jzEn(
    'wu_wu',
    'Wu-Wu',
    'Sits on Peak Seal blade (Heavenly-Fire Nayin); monumental warmth requiring urgent Ren-Gui irrigation and Jia.',
  ),
  jzEn(
    'ji_wei',
    'Ji-Wei',
    'Sits on rooted Peer farmland (Heavenly-Fire Nayin); steady endurance flourishing under Gui rain and Bing sun.',
  ),
  jzEn(
    'geng_shen',
    'Geng-Shen',
    'Sits on Thriving Lu steel (Pomegranate-Wood Nayin); pure metallic resolve forged into greatness by Ding and Jia.',
  ),
  jzEn(
    'xin_you',
    'Xin-You',
    'Sits on Thriving Lu gem (Pomegranate-Wood Nayin); crystalline poise perfected by clear Ren Water rinsing.',
  ),
  jzEn(
    'ren_xu',
    'Ren-Xu',
    'Sits on Seven Killings and Fire-Wealth vault (Great-Ocean Water Nayin); broad vision balanced by Jia and Bing.',
  ),
  jzEn(
    'gui_hai',
    'Gui-Hai',
    'Sits on Peak ocean current (Great-Ocean Water Nayin); deep strategic breadth harmonized by Wu-Ding Fire-Earth.',
  ),
]);
