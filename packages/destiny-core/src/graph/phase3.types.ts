import type { ExecuteDestinyDagParams } from './dag-executor.js';
import type { CanonicalTimeContext } from '../kernel/index.js';
import type { LiuyaoInput } from '../systems/liuyao/index.js';
import type { QimenRuleProfile } from '../systems/qimen/index.js';
import type { MeihuaCast } from '../systems/meihua/index.js';
import type { CardsInput } from '../systems/cards/index.js';
import type { FengshuiInput } from '../systems/fengshui/index.js';
import type { AuspiciousParams } from '../projectors/auspicious/index.js';
export interface Phase3Systems {
  readonly liuyao?: Omit<
    LiuyaoInput,
    'monthBranch' | 'dayGanzhi' | 'questionDomain' | 'anchorUtcMs'
  >;
  readonly qimen?: Partial<QimenRuleProfile>;
  readonly meihua?: {
    readonly cast: MeihuaCast;
  };
  readonly cards?: CardsInput;
  readonly almanac?: true | { readonly election: AuspiciousParams };
  readonly fengshui?: Omit<FengshuiInput, 'completionTime'> & {
    readonly completionTime?: CanonicalTimeContext;
  };
}
export interface ExecutePhase3Params extends ExecuteDestinyDagParams {
  readonly systems: Phase3Systems;
}
