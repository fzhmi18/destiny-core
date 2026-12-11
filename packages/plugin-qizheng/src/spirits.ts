import type { CanonicalTimeContext } from 'destiny-core/kernel';
import type { QizhengFoundation } from './chart.js';
import { required } from './checked.js';
import {
  JIAQIAN_OFFSETS,
  STEM_STAR_SPIRITS,
  STEM_BRANCH_SPIRITS,
  YEAR_BRANCH_SPIRITS,
  SPIRIT_RULE_SOURCE,
} from './registries/spirits.registry.js';

export function arrangeQizhengSpirits(chart: QizhengFoundation, time: CanonicalTimeContext) {
  const stem = time.pillars.year.stemIndex,
    branch = time.pillars.year.branchIndex;
  const ref = (ruleId: string) => ({
    ruleId: `qizheng.spirit.${ruleId}`,
    canonSourceId: SPIRIT_RULE_SOURCE.canonSourceId,
    sectionCode: SPIRIT_RULE_SOURCE.sectionCode,
    schoolTag: 'guolao_printed_tables',
  });
  const branchSpirits = [
    ...Object.entries(STEM_BRANCH_SPIRITS).map(([code, row]) => ({
      code,
      branchIndex: required(row[stem]),
    })),
    ...Object.entries(YEAR_BRANCH_SPIRITS).map(([code, row]) => ({
      code,
      branchIndex: required(row[branch]),
    })),
    ...Object.entries(JIAQIAN_OFFSETS).map(([code, offset]) => ({
      code,
      branchIndex: (branch + offset) % 12,
    })),
  ];
  const starSpirits = Object.entries(STEM_STAR_SPIRITS).map(([code, row]) => ({
    code,
    star: required(row[stem]),
  }));
  starSpirits.push({ code: 'kejia', star: required(chart.palaces[6]).ruler });
  return {
    branchSpirits: branchSpirits.map((s) => ({
      ...s,
      palaceIndex: (s.branchIndex - chart.lifeBranch + 12) % 12,
      occupantStars: chart.stars.filter((x) => x.branchIndex === s.branchIndex).map((x) => x.star),
      ruleRef: ref(s.code),
    })),
    starSpirits: starSpirits.map((s) => ({ ...s, ruleRef: ref(s.code) })),
    pendingCollation: ['jiahou_song_complete_collation'],
    source: SPIRIT_RULE_SOURCE,
    calibrationStatus: 'transcribed_public_domain_tables; not facsimile_collated',
  };
}
