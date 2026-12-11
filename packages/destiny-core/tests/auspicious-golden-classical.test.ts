import { describe, expect, it } from 'vitest';
import { executeDestinyDag } from '../src/graph/dag-executor.js';
import { resolveCanonicalTimeContext, type CanonicalTimeContext } from '../src/kernel/index.js';
import { getStemMeta } from '../src/primitives/index.js';
import {
  projectAuspicious,
  type ElectionActivity,
  type ElectionParticipant,
} from '../src/projectors/auspicious/index.js';
import { baziPlugin, type B6UsefulGodPayload } from '../src/systems/bazi/index.js';
import { branchesClash } from '../src/systems/liuyao/engine.js';
import { required } from '../src/primitives/checked.js';

function makeTime(localIso: string): CanonicalTimeContext {
  return resolveCanonicalTimeContext({
    localIso,
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.23,
    longitudeDeg: 121.47,
    useTrueSolarTime: false,
  });
}

function makeParticipant(id: string, localIso: string, gender: 'male' | 'female'): {
  participant: ElectionParticipant;
  b6: B6UsefulGodPayload;
} {
  const graph = executeDestinyDag({
    time: makeTime(localIso),
    plugins: [baziPlugin],
    systemInputs: { bazi: { gender } },
  });
  const b6 = required(
    graph.nodes.find((n) => n.nodeId === 'bazi:b6:qiongtong_arbiter')?.payload,
  ) as unknown as B6UsefulGodPayload;
  return { participant: { participantId: id, graph }, b6 };
}

const PERSON_A = makeParticipant('p_a', '1990-06-15T12:00:00', 'male');
const PERSON_B = makeParticipant('p_b', '1992-12-20T08:00:00', 'female');
const PERSON_C = makeParticipant('p_c', '1988-03-08T16:00:00', 'male');

const CIVIL_ACTIVITIES: readonly Exclude<ElectionActivity, 'cesarean'>[] = [
  'marriage',
  'opening',
  'earthwork',
  'moving',
  'contract',
  'travel',
];

describe('Auspicious Election Independent Classical Golden Suite (62 Cases)', () => {
  // 30 Cases: 6 activities x 5 distinct calendar dates for single participant
  const singleCases = CIVIL_ACTIVITIES.flatMap((activity, aIdx) =>
    [1, 5, 9, 13, 17].map((dayOffset, dIdx) => ({
      caseId: `single-${activity}-${dIdx + 1}`,
      activity,
      iso: `2026-08-${String(dayOffset + (aIdx % 3)).padStart(2, '0')}T10:00:00`,
    })),
  );

  it.each(singleCases)(
    'single-participant ledger & clash/useful-god accounting: $caseId',
    ({ activity, iso }) => {
      const candidateTime = makeTime(iso);
      const result = projectAuspicious({
        activity,
        candidates: [candidateTime],
        participants: [PERSON_A.participant],
      });
      const c = required(result.candidates[0]);
      // Exact ledger conservation
      expect(c.score).toBe(c.ledger.reduce((acc, item) => acc + item.delta, 0));

      // Independent month-broken check
      const isMonthBroken = branchesClash(
        candidateTime.pillars.month.branchIndex,
        candidateTime.pillars.day.branchIndex,
      );
      expect(c.exclusionReasons.includes('month_broken')).toBe(isMonthBroken);
      if (isMonthBroken) {
        expect(c.ledger.some((l) => l.rule === 'month_broken' && l.delta === -30)).toBe(true);
      }

      // Independent participant useful/taboo check on day stem
      const dayEl = getStemMeta(candidateTime.pillars.day.stemIndex).wuxing;
      const isTaboo = PERSON_A.b6.tabooElements.includes(dayEl);
      const isUseful =
        dayEl === PERSON_A.b6.primaryUsefulElement ||
        PERSON_A.b6.secondaryJoyElements.includes(dayEl);
      expect(c.exclusionReasons.includes('participant_taboo:p_a:day')).toBe(isTaboo);
      if (isTaboo) {
        expect(
          c.ledger.some(
            (l) => l.rule === 'participant_taboo' && l.delta === -12 && l.participantId === 'p_a',
          ),
        ).toBe(true);
      } else if (isUseful) {
        expect(
          c.ledger.some(
            (l) => l.rule === 'participant_useful' && l.delta === 6 && l.participantId === 'p_a',
          ),
        ).toBe(true);
      }
    },
  );

  // 20 Cases: Multi-participant (2 & 3 participants) joint taboo & useful-god scoring
  const multiCases = Array.from({ length: 20 }, (_, i) => ({
    caseId: `multi-${i + 1}`,
    activity: required(CIVIL_ACTIVITIES[i % CIVIL_ACTIVITIES.length]),
    iso: `2026-09-${String(i + 1).padStart(2, '0')}T14:00:00`,
    threePeople: i % 2 === 1,
  }));

  it.each(multiCases)(
    'multi-participant joint election ledger: $caseId',
    ({ activity, iso, threePeople }) => {
      const candidateTime = makeTime(iso);
      const people = threePeople ? [PERSON_A, PERSON_B, PERSON_C] : [PERSON_A, PERSON_B];
      const result = projectAuspicious({
        activity,
        candidates: [candidateTime],
        participants: people.map((p) => p.participant),
      });
      const c = required(result.candidates[0]);
      expect(c.score).toBe(c.ledger.reduce((acc, item) => acc + item.delta, 0));

      const dayEl = getStemMeta(candidateTime.pillars.day.stemIndex).wuxing;
      for (const p of people) {
        const pid = p.participant.participantId;
        const expectedTaboo = p.b6.tabooElements.includes(dayEl);
        expect(c.exclusionReasons.includes(`participant_taboo:${pid}:day`)).toBe(expectedTaboo);
      }
      if (c.exclusionReasons.length > 0) {
        expect(result.best).toBeNull();
      } else {
        expect(result.best?.time.utcEpochMs).toBe(candidateTime.utcEpochMs);
      }
    },
  );

  // 12 Cases: Cesarean medical-window guardrails & child Dayun projection
  const cesareanCases = Array.from({ length: 12 }, (_, i) => ({
    caseId: `cesarean-${i + 1}`,
    iso: `2026-10-${String(i + 1).padStart(2, '0')}T${String((i * 2) % 24).padStart(2, '0')}:30:00`,
    gender: (i % 2 === 0 ? 'male' : 'female') as 'male' | 'female',
    insideWindow: i < 8,
  }));

  it.each(cesareanCases)(
    'cesarean window constraint & child projection: $caseId',
    ({ iso, gender, insideWindow }) => {
      const t = makeTime(iso);
      const medicalWindow = insideWindow
        ? {
            startUtcMs: t.utcEpochMs - 3600000,
            endUtcMs: t.utcEpochMs + 3600000,
            clinicianApproved: true as const,
          }
        : {
            startUtcMs: t.utcEpochMs + 3600000,
            endUtcMs: t.utcEpochMs + 7200000,
            clinicianApproved: true as const,
          };
      const result = projectAuspicious({
        activity: 'cesarean',
        candidates: [t],
        participants: [PERSON_B.participant],
        childGender: gender,
        medicalWindow,
      });
      const c = required(result.candidates[0]);
      expect(result.medicalMetadata?.medicalPriority).toBe(true);
      expect(result.medicalMetadata?.disclaimerClauseKey).toBe('almanac:medical_priority');
      if (insideWindow) {
        expect(c.exclusionReasons).not.toContain('outside_medical_window');
        if (c.eligible) {
          expect(c.child?.firstThreeDayun).toHaveLength(3);
          expect(c.child?.pillars.hour).not.toBeNull();
        } else {
          expect(c.child).toBeNull();
        }
      } else {
        expect(c.exclusionReasons).toContain('outside_medical_window');
        expect(c.child).toBeNull();
        expect(result.best).toBeNull();
      }
    },
  );
});
