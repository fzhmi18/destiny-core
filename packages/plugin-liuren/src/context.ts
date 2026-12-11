import { z } from 'zod';
import type { LiurenFacts } from './predicate.js';

/** Observed/question metadata, never a caller-supplied Bifa hit list. */
export const LiurenCastingContextSchema = z
  .object({
    transmissionSelectionDisputed: z.boolean().optional(),
    objective: z.enum(['seek', 'avoid']).optional(),
    apparentHexagramControlsSubject: z.boolean().optional(),
    transmissionRelevant: z.boolean().optional(),
    categoryBranch: z.number().int().min(0).max(11).optional(),
    unsolicitedCategoryObserved: z.boolean().optional(),
    repeatedQuestion: z.boolean().optional(),
    auspiciousSignsObserved: z.boolean().optional(),
    disasterAlreadyOccurred: z.boolean().optional(),
    ominousSignsObserved: z.boolean().optional(),
  })
  .strict();
export type LiurenCastingContext = z.infer<typeof LiurenCastingContextSchema>;

export function castingContextFacts(context?: LiurenCastingContext): LiurenFacts {
  const parsed = LiurenCastingContextSchema.parse(context ?? {});
  return Object.fromEntries(
    Object.entries(parsed).flatMap(([key, v]) => (v === undefined ? [] : [[`context.${key}`, v]])),
  );
}
