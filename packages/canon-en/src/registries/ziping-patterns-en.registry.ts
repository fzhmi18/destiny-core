import type { ClauseKey } from 'destiny-core/types';
import type { CanonEntryEn } from '../index.js';

function zpGroupEn(
  code: string,
  titleEn: string,
  formedEn: string,
  brokenEn: string,
  rescuedEn: string,
): readonly (readonly [string, CanonEntryEn])[] {
  const mk = (
    suffix: 'formed' | 'broken' | 'rescued',
    label: string,
    summaryEn: string,
  ): readonly [string, CanonEntryEn] => {
    const clauseKey = `bazi:pattern.${code}.${suffix}` as ClauseKey;
    return [
      clauseKey,
      {
        clauseKey,
        sourceWorkEn: 'True Principles of Ziping (Ziping Zhenquan)',
        publicDomainVerified: true,
        termEn: `${titleEn} (${label})`,
        summaryEn,
      },
    ];
  };
  return [
    mk('formed', 'Formed', formedEn),
    mk('broken', 'Broken', brokenEn),
    mk('rescued', 'Rescued', rescuedEn),
  ];
}

export const ZIPING_PATTERNS_EN: Readonly<Record<string, CanonEntryEn>> = Object.fromEntries([
  ...zpGroupEn(
    'zhengguan',
    'Direct Officer Pattern',
    'Pure Direct Officer nourished by Wealth and guarded by Seal yields principled governance and career stature.',
    'Unrestrained Hurting Officer, Seven-Killings admixture, or severe month-branch clash undermines official integrity.',
    'Seal restraining Hurting Officer or Eating God clearing mixed Killings restores pattern dignity through remedy.',
  ),
  ...zpGroupEn(
    'qisha',
    'Seven Killings Pattern',
    'Vigorous Seven Killings tamed by Eating God, transformed by Seal, or matched by Yang Blade forges decisive authority.',
    'Overwhelming Killings without control or Wealth/Owl destroying the Eating-God check creates severe pressure.',
    'Timely Seal transformation or peer-blade alliance converts raw external pressure into executive momentum.',
  ),
  ...zpGroupEn(
    'zhengcai',
    'Direct Wealth Pattern',
    'Rooted Day Master backed by Output generation or Officer protection enables steady, disciplined wealth stewardship.',
    'Unchecked Rob-Wealth rivalry or severe Day-Master weakness under heavy Wealth causes financial leakage.',
    'Direct Officer restraining Rob-Wealth or Output bridging peer rivalry restores sustainable resource flow.',
  ),
  ...zpGroupEn(
    'piancai',
    'Indirect Wealth Pattern',
    'Strong Day Master with flowing Output and protective Officer excels at venture expansion and capital allocation.',
    'Rival peers seizing unguarded Indirect Wealth or weak self overburdened by capital leads to speculative loss.',
    'Officer checking Rival Peers or Output channeling peer energy back into Wealth rescues commercial viability.',
  ),
  ...zpGroupEn(
    'zhengyin',
    'Direct Seal Pattern',
    'Direct Seal energized by Officer/Killings or vented through refined Output confers scholarship and institutional backing.',
    'Excessive Wealth directly damaging the Direct Seal erodes foundational support and credibility.',
    'Peers dividing intrusive Wealth or Officer bridging Wealth into Seal rehabilitates structural protection.',
  ),
  ...zpGroupEn(
    'pianyin',
    'Indirect Seal Pattern',
    'Indirect Seal balanced by Indirect Wealth or paired with Seven Killings unlocks deep strategic and technical acuity.',
    'Unchecked Indirect Seal seizing the Eating God (Owl Steals Food) restricts vitality and creative flow.',
    'Indirect Wealth restraining the intrusive Owl liberates Eating-God productivity and mental clarity.',
  ),
  ...zpGroupEn(
    'shishen',
    'Eating God Pattern',
    'Clear Eating God generating Wealth or taming Seven Killings without Owl interference brings craftsmanship and abundance.',
    'Intrusive Indirect Seal seizing Eating God without Wealth rescue blocks livelihood and expressive ease.',
    'Wealth suppressing the Owl or Peers deflecting Owl pressure revives Eating-God prosperity.',
  ),
  ...zpGroupEn(
    'shangguan',
    'Hurting Officer Pattern',
    'Hurting Officer generating Wealth, paired with Seal restraint, or counterbalancing Killings produces brilliant innovation.',
    'Unrestrained Hurting Officer clashing Direct Officer without Seal or Wealth mediation triggers conflict and hubris.',
    'Seal curbing excess edge or Wealth bridging Hurting Officer into Officer converts brilliance into achievement.',
  ),
  ...zpGroupEn(
    'jianlu',
    'Month Thriving Lu Pattern',
    'Robust month-branch Lu channeled cleanly through Officer, Wealth, or Output fosters self-made independence.',
    'Crowded peers lacking Officer restraint or Output outlet leads to stagnation and resource contention.',
    'Officer discipline or Output-to-Wealth venting directs abundant self-strength toward constructive enterprise.',
  ),
  ...zpGroupEn(
    'yuejie',
    'Month Blade / Rob-Wealth Pattern',
    'Formidable Month Blade matched by Seven Killings or Direct Officer commands high-stakes leadership.',
    'Unchecked Blade seizing Wealth without official control or output channeling provokes volatility and loss.',
    'Official restraint or Output bridging tames raw Blade intensity into disciplined execution.',
  ),
  ...zpGroupEn(
    'cong_cai',
    'Follow-Wealth Special Pattern',
    'Rootless Day Master surrendering wholly to thriving Wealth and Output achieves agile commercial mastery.',
    'Stubborn peer or seal roots resisting the dominant Wealth current create internal friction and financial swings.',
    'Output and Wealth neutralizing minor counter-roots restore smooth alignment with the prevailing Wealth trend.',
  ),
  ...zpGroupEn(
    'cong_sha',
    'Follow-Killings Special Pattern',
    'Rootless Day Master aligning wholly with dominant Official/Killings power rises through institutional authority.',
    'Intrusive Output challenging dominant Killings or weak self-roots resisting authority causes acute conflict.',
    'Wealth bridging intrusive Output back into Official power reconciles the chart with dominant authority.',
  ),
  ...zpGroupEn(
    'cong_er',
    'Follow-Output Special Pattern',
    'Thriving Output flowing unobstructed into Wealth (Child Seeing Child) yields exceptional creative and commercial renown.',
    'Intrusive Seal striking the dominant Output current disrupts inspiration and reputation.',
    'Exposed Wealth restraining the intrusive Seal safeguards continuous Output-to-Wealth circulation.',
  ),
  ...zpGroupEn(
    'cong_shi',
    'Follow-Momentum Special Pattern',
    'Rootless Day Master moving harmoniously with combined Output, Wealth, and Officer currents excels through adaptability.',
    'Internal warfare among Output and Officer without Wealth mediation fragments external momentum.',
    'Wealth mediating between Output and Officer unifies multi-vector external forces.',
  ),
  ...zpGroupEn(
    'quzhi_wood',
    'Quzhi Dominant-Wood Pattern',
    'Pure, commanding Wood momentum nourished by Water or vented by Fire embodies benevolence and enduring vitality.',
    'Isolated Metal clashing against overwhelming Wood momentum provokes backlash and structural strain.',
    'Water bridging Metal into Wood or Fire subduing intrusive Metal preserves unified Wood flow.',
  ),
  ...zpGroupEn(
    'yanshang_fire',
    'Yanshang Dominant-Fire Pattern',
    'Pure, radiant Fire momentum supported by Wood or vented through Earth radiates charisma and leadership.',
    'Intrusive Water clashing against roaring Fire momentum triggers abrupt turbulence.',
    'Wood bridging intrusive Water into Fire restores luminous elemental continuity.',
  ),
  ...zpGroupEn(
    'jiase_earth',
    'Jiase Dominant-Earth Pattern',
    'Deep, unified Earth momentum warmed by Fire or vented into Metal confers trustworthiness and broad capacity.',
    'Intrusive Wood attacking massed Earth momentum provokes stubborn friction and digestive imbalance.',
    'Fire bridging Wood into Earth or Metal trimming intrusive Wood safeguards monumental stability.',
  ),
  ...zpGroupEn(
    'congge_metal',
    'Congge Dominant-Metal Pattern',
    'Pure, resolute Metal momentum backed by Earth or vented into crystal Water delivers principled decisiveness.',
    'Intrusive Fire clashing against massed Metal momentum sparks acute contention.',
    'Moist Earth bridging Fire into Metal converts confrontation into tempered strength.',
  ),
  ...zpGroupEn(
    'runxia_water',
    'Runxia Dominant-Water Pattern',
    'Mighty, unobstructed Water momentum fed by Metal or vented into Wood fosters strategic depth and fluidity.',
    'Dry Earth damming overwhelming Water momentum provokes turbulent overflow.',
    'Metal bridging Earth into Water restores smooth intellectual and material circulation.',
  ),
  ...zpGroupEn(
    'huaqi_earth',
    'Jia-Ji Transform-to-Earth Pattern',
    'Seasonal Jia-Ji union transforming cleanly into Earth without Wood disruption brings grounded prosperity.',
    'Exposed Wood attacking the transformed Earth field or rival combinations disrupts true transformation.',
    'Fire bridging intrusive Wood into Earth protects the transformed elemental field.',
  ),
  ...zpGroupEn(
    'huaqi_metal',
    'Yi-Geng Transform-to-Metal Pattern',
    'Seasonal Yi-Geng union transforming cleanly into Metal without Fire damage yields crisp executive authority.',
    'Blazing Fire attacking transformed Metal or untransformed self-roots breaks fusion purity.',
    'Earth bridging Fire into Metal preserves the integrity of the transformed Metal field.',
  ),
  ...zpGroupEn(
    'huaqi_water',
    'Bing-Xin Transform-to-Water Pattern',
    'Seasonal Bing-Xin union transforming cleanly into Water without heavy Earth blockage confers agile wisdom.',
    'Dense Earth damming transformed Water compromises clarity and follow-through.',
    'Metal bridging Earth into Water restores pristine transformed circulation.',
  ),
  ...zpGroupEn(
    'huaqi_wood',
    'Ding-Ren Transform-to-Wood Pattern',
    'Seasonal Ding-Ren union transforming cleanly into Wood without Metal severance fosters creative growth.',
    'Sharp Metal severing transformed Wood impairs vitality and structural coherence.',
    'Water bridging Metal into Wood sustains thriving transformed momentum.',
  ),
  ...zpGroupEn(
    'huaqi_fire',
    'Wu-Gui Transform-to-Fire Pattern',
    'Seasonal Wu-Gui union transforming cleanly into Fire without icy Water quenching brings cultural prominence.',
    'Surging Water extinguishing transformed Fire dims clarity and ambition.',
    'Wood bridging Water into Fire rekindles luminous transformed momentum.',
  ),
  ...zpGroupEn(
    'liang_shen_cheng_xiang',
    'Dual-Element Symmetry Pattern',
    'Two balanced elements circulating cleanly without third-element contamination produce rare specialized excellence.',
    'An intrusive third taboo element attacking either pillar disrupts delicate dual-element equilibrium.',
    'Bridging or transforming the intrusive element back into the dual cycle restores structural purity.',
  ),
]);
