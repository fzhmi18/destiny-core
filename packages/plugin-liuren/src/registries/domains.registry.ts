import type { QuestionDomain } from 'destiny-core/types';

export interface DomainAnchor {
  readonly relatives: readonly string[];
  readonly generals: readonly string[];
  readonly spiritKeys: readonly string[];
}
export const DOMAIN_ANCHORS: Readonly<Record<QuestionDomain, DomainAnchor>> = {
  wealth_investment: { relatives: ['wealth'], generals: ['dragon'], spiritKeys: [] },
  career_official: {
    relatives: ['official', 'parent'],
    generals: ['nobleman', 'constant'],
    spiritKeys: ['dayLu'],
  },
  marriage_romance: {
    relatives: ['wealth', 'official'],
    generals: ['six_harmony', 'empress'],
    spiritKeys: [],
  },
  litigation_compete: { relatives: ['official'], generals: ['hook', 'sparrow'], spiritKeys: [] },
  health_safety: { relatives: ['official', 'child'], generals: ['tiger'], spiritKeys: [] },
  travel_relocation: { relatives: [], generals: [], spiritKeys: ['yima', 'tianma', 'dingma'] },
  cooperation_partnership: { relatives: ['sibling'], generals: ['six_harmony'], spiritKeys: [] },
  lost_property: { relatives: ['wealth'], generals: ['warrior'], spiritKeys: [] },
  academic_exam: {
    relatives: ['parent'],
    generals: ['sparrow', 'nobleman'],
    spiritKeys: ['huangshu'],
  },
  general_inquiry: { relatives: [], generals: [], spiritKeys: ['dayDe'] },
};
