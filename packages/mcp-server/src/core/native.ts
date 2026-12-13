import { z } from 'zod';
import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
import type { CanonicalTimeContext } from 'destiny-core/kernel';
import { evaluateBoneWeight } from 'destiny-core/systems/bone-weight';
import { evaluateKongming } from 'destiny-core/systems/kongming';
import { evaluateZhuge } from 'destiny-core/systems/zhuge';
import { evaluateTempleLots } from 'destiny-core/systems/temple-lots';
import { evaluateXiaoliuren } from 'destiny-core/systems/xiaoliuren';
import { evaluateJinkoujue } from 'destiny-core/systems/jinkoujue';
import { evaluateHuangjiJingshi } from 'destiny-core/systems/huangji-jingshi';
import { evaluateWuyunLiuqi } from 'destiny-core/systems/wuyun-liuqi';
import { drawTarot, drawLenormand, drawRunes, drawJiaziOracle } from 'destiny-core/systems/cards';
import { schemas } from '../tools/schemas.js';
import type { EnvelopeLimitation } from './contracts.js';

function timed<T extends { readonly time: CanonicalTimeContext }, R>(fn: (input: T) => R) {
  return (input: Record<string, unknown>, time: CanonicalTimeContext): R =>
    fn({ ...input, time } as T);
}
const strokeSchema = z.object({
  characters: z.string(),
  dictionary: z.object({
    id: z.string().min(1),
    version: z.string().min(1),
    source: z.object({
      url: z.string().url(),
      edition: z.string().min(1),
      license: z.string().min(1),
      collationNote: z.string().min(1),
    }),
    entries: z.record(z.string(), z.number().int().positive()),
  }),
});
function zhuge(input: Record<string, unknown>, time: CanonicalTimeContext) {
  const p = strokeSchema.parse(input);
  return evaluateZhuge({
    time,
    characters: p.characters,
    adapter: {
      id: p.dictionary.id,
      version: p.dictionary.version,
      source: p.dictionary.source,
      lookup: (character) => p.dictionary.entries[character],
    },
  });
}
const handlers = {
  bone_weight: timed(evaluateBoneWeight),
  kongming: timed(evaluateKongming),
  zhuge,
  temple_lots: timed(evaluateTempleLots),
  xiaoliuren: timed(evaluateXiaoliuren),
  jinkoujue: timed(evaluateJinkoujue),
  huangji_jingshi: timed(evaluateHuangjiJingshi),
  wuyun_liuqi: timed(evaluateWuyunLiuqi),
  tarot: (input: Record<string, unknown>) =>
    drawTarot(input as unknown as Parameters<typeof drawTarot>[0]),
  lenormand: (input: Record<string, unknown>) =>
    drawLenormand(input as unknown as Parameters<typeof drawLenormand>[0]),
  runes: (input: Record<string, unknown>) =>
    drawRunes(input as unknown as Parameters<typeof drawRunes>[0]),
  jiazi_oracle: (input: Record<string, unknown>) =>
    drawJiaziOracle(input as unknown as Parameters<typeof drawJiaziOracle>[0]),
};
export function evaluateNative(input: unknown) {
  const p = schemas.destiny_evaluate_native.parse(input);
  const { useTrueSolarTime, ziHourMode, ...civil } = p.time;
  const time = resolveCanonicalTimeContext({
    ...civil,
    ...(useTrueSolarTime === undefined ? {} : { useTrueSolarTime }),
    ...(ziHourMode === undefined ? {} : { ziHourMode }),
  });
  return handlers[p.system](p.input, time);
}
export function nativeLimitations(data: unknown): readonly EnvelopeLimitation[] {
  const parsed = z
    .object({
      observabilityLimitations: z.array(
        z.object({
          code: z.string(),
          severity: z.enum(['info', 'warning', 'critical_boundary']),
          clauseKey: z.templateLiteral([z.string(), ':', z.string()]),
        }),
      ),
    })
    .safeParse(data);
  return parsed.success ? parsed.data.observabilityLimitations : [];
}
