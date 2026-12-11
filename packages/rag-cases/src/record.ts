import { z } from 'zod';
import type { DestinyGraph, RagFeatureSignature } from 'destiny-core/graph';
import type { RuleProfile } from 'destiny-core/types';
import type { CanonicalTimeInput } from 'destiny-core/kernel';

export type CaseLicenseBasis = 'public_domain' | 'original_synthesis';

export const CaseLicenseBasisSchema = z.enum(['public_domain', 'original_synthesis']);

export const CanonCaseProvenanceSchema = z.object({
  sourceUrl: z.string().min(1),
  edition: z.string().min(1),
  locator: z.string().min(1),
  eraOrAuthor: z.string().min(1),
  editionNote: z.string().min(1),
  licenseBasis: CaseLicenseBasisSchema,
  transcriptionStatus: z.enum(['transcribed', 'printed_plate_only']),
  rights: z.literal('public_domain_original'),
  limitations: z.array(z.string()),
});

/** Printed facts, never silently reverse-inferred birth dates. */
export type CanonCaseInput =
  | { readonly kind: 'bazi_pillars'; readonly pillars: readonly [number, number, number, number] }
  | {
      readonly kind: 'liuyao_plate';
      readonly monthBranch: number;
      readonly dayGanzhi: number;
      readonly lines: readonly number[];
    }
  | {
      readonly kind: 'astrology_instant';
      readonly time: CanonicalTimeInput;
      readonly originalDate: string;
      readonly calendar: 'julian';
      readonly clock: 'local_mean_time';
    }
  | {
      readonly kind: 'fengshui_period';
      readonly period: number;
      readonly sittingDegrees: number;
      readonly chartMethod: 'xiagua';
    };

export interface CanonCaseSeed {
  readonly caseId: string;
  readonly system: 'bazi' | 'liuyao' | 'astrology' | 'fengshui';
  readonly sourceBook: string;
  readonly sourceSection: string;
  readonly input: CanonCaseInput;
  readonly ruleProfile: RuleProfile;
  readonly classicalOutcomeSummary: string;
  readonly modernTags: readonly string[];
  readonly provenance: {
    readonly sourceUrl: string;
    readonly edition: string;
    readonly locator: string;
    readonly eraOrAuthor: string;
    readonly editionNote: string;
    readonly licenseBasis: CaseLicenseBasis;
    readonly transcriptionStatus: 'transcribed' | 'printed_plate_only';
    readonly rights: 'public_domain_original';
    readonly limitations: readonly string[];
  };
}

/** Versioned JSONL row for SQL JSONB + token + vector hybrid retrieval. */
export interface CanonCaseRecord extends CanonCaseSeed {
  readonly schemaVersion: '1.0';
  readonly featureSignature: RagFeatureSignature;
  readonly graphHash: string;
}

export interface CaseBuildResult {
  readonly record: CanonCaseRecord;
  readonly graph: DestinyGraph;
}
