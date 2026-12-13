import type { CanonEntryZh } from '../index.js';
const entries: Record<string, CanonEntryZh> = {};
for (let lot = 1; lot <= 92; lot++) {
  const key = `temple_lots:ssgw.lot_${String(lot).padStart(2, '0')}` as const;
  entries[key] = {
    clauseKey: key,
    canonTitle: `三山国王第${lot}签结构引导`,
    modernSummaryZh:
      '签号定位已经计算；签题、签诗及传统分项解释须由独立底本适配器提供。先记录问题，核对来源，再结合现实证据比较行动。',
    sourceBook: 'destiny-core v1.3 structural reading framework',
    eraOrAuthor: 'destiny-core project authors',
    editionNote: 'Original guidance v1; no classical quotation or legacy corpus copied.',
    licenseBasis: 'original_synthesis',
    interpretationStatus: 'structural_only',
    editionTextStatus: 'external_edition_adapter_required',
    observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL', 'EXTERNAL_EDITION_ADAPTER_REQUIRED'],
    readingFramework: {
      context: '记录问题与实际背景。',
      edition: '核验注入底本及授权。',
      reflection: '以象征作为反思提示。',
      evidence: '用现实证据比较行动；不得推定健康、寿命或必然事件。',
    },
  };
}
export const TEMPLE_LOTS_ZH = entries;
