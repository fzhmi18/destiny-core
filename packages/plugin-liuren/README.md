# @destiny-core/plugin-liuren

Independent, isomorphic Da Liu Ren plugin for the destiny-core six-layer platform. Public-domain source texts and independent printed-plate regressions are described in [SOURCES.md](SOURCES.md).

```ts
import { executeDestinyDag } from 'destiny-core';
import { liurenPlugin, createLiurenWorkbench } from '@destiny-core/plugin-liuren';

const graph = executeDestinyDag({
  time: {
    localIso: '2024-08-12T10:30:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.2304,
    longitudeDeg: 121.4737,
  },
  questionDomain: 'wealth_investment',
  plugins: [liurenPlugin],
  seed: 'recorded-session-seed',
  systemInputs: {
    liuren: {
      casting: { kind: 'clock' },
      participant: { birthYearGanzhiIndex: 0, gender: 'male', nominalAge: 41 },
      timingHorizonDays: 60,
    },
  },
});
const workbench = createLiurenWorkbench(graph);
// workbench.evidence, .signature, .foundation, .rules, .relationships, .verify(...)
```

`LiurenRuleProfileSchema.parse({})` expands all defaults; unknown keys and invalid enums are rejected. Pass the result as `systemOptions.liuren` or `ruleProfile.plugins.liuren`.

| Field | Default | Alternative |
| --- | --- | --- |
| `monthGeneralPolicy` | `zhongqi_solar_term` | `true_sun_longitude` |
| `shehaiPolicy` | `depth_then_mengzhongji` | `mengzhongji_direct` |
| `noblemanSong` | `jia_wu_geng_niu_yang` | `jia_yang_wu_geng_niu` |
| `dayNightBoundary` | `mao_you_fixed` | `local_sunrise_sunset` |

Casting accepts `clock`, `living_hour` with an explicit `hourBranchIndex`, `reported_number` with a positive safe integer, or `lot`. Reports use **1 = Zi**, 12 = Hai, 13 = Zi. Lot casting uses only the supplied L0 `SeededRng`; seed fingerprints are retained. The selected casting hour changes the plate, while **actual clock time** determines day/night. Clock casting and fixed day/night require a known clock hour. Missing time is an error, not an invented noon chart.

Both month-general policies share L0 apparent geocentric solar longitude: a Zhongqi boundary is a 30-degree crossing in this model. They normally agree. No artificial school difference is introduced. True solar correction is never applied twice. Sunrise/sunset and polar status come directly from L0.

`LR1` contains the heaven/earth permutations, stem lodgings, four lessons, one nine-method decision, full Shehai steps and counts, generals, hidden stems, relatives, voids, life positions and spirits. Fuyin and Fanyin are exclusive top-level methods, with the underlying conflict subtype retained. Shehai excludes the departure palace from new harm counts, matching the Daquan Ding-Mao example (Hai on Chou: five harms). Generals are indexed by **heaven branch**, with their earth position separately exposed. Xunkong is intrinsic cycle void; luokong and xiankong are aliases for a deity standing on void earth in this edition. Void branches have no hidden stem (`null`).

Participant data is all-or-none and uses caller-supplied **nominal age**, avoiding an implicit birthday/age convention. Male age one starts at Bing-Yin and advances; female age one starts at Ren-Shen and retreats. Without participant data, life roles are absent and an observability limitation is emitted. Tiande retains mixed stem/branch targets rather than coercing every deity into a branch.

`LR2` separates declarative AST registries from evaluation. All 100 Bifa clauses have executable predicates. Clauses 93–95 and 97–100 consume strict optional `castingContext` observations: disputed transmission selection, seek/avoid objective, apparent hexagram control, transmission relevance/category branch, unsolicited category, repeated questioning/auspices, and prior danger/ominous signs. Missing context yields `missing_context` plus missing fields; matched context produces normal evidence nodes. False observations are not inferred from absent inputs. See [Sprint B source conventions](../../docs/SPRINT_B_SOURCES.md). Every hit gets its own node, rule reference, clause key and triggering fact values. Derivative patterns are distinct from nine-method selection. Relatives retain each branch's native element; combined transmission elements for Bifa are separately recorded. Season strength uses the **month branch element** convention; it does not compute an additional daily earth-rulership schedule. Interpretations are marked `heuristic`.

`LR3` exposes every directed element relation among host (day stem), guest (day branch), initial/middle/final and available natal/annual upper deities. Domain anchor reasons remain visible. Primary-anchor priority is transmissions, day upper, branch upper, participant uppers, then remaining candidates; the full ordered list is returned. Rescuers control the selected category's controller; taboos control that category. `cooperation_partnership` is an explicit core `QuestionDomain` addition. Marriage retains both wealth/official categories rather than assuming the participant's role from missing personal context.

Timing returns **candidate calendar day windows**, not event probabilities or promises. Initial/final strength, void filling/clashes, horses and life combinations appear as reasons. Local-noon calendar checks use L0; dates are not constructed by adding fixed 24-hour UTC windows across daylight-saving transitions. The horizon is explicitly bounded to 1–366 days (default 60).

`LR4` supports `createLiurenWorkbench`, `compareLiurenProfiles`, core `EvidencePacker`, `RagFeatureSignature`, `verifyAiClaims` and plugin-specific L5 checks. Workbench evidence includes relationship edges and dependency closure. Use `runInvariantChecks(graph, { plugins: [liurenPlugin] })` to opt into the plugin's chart-replay and adornment checks. Lite mode follows the core's evidence-stripping protocol.

The deprecated `liurenPluginStub` name aliases the real plugin. The Phase 0 placeholder options and `liuren:stub:phase0` token are removed; migrate to the explicit profile above. Canon and classical case packages stay optional and are never imported by the plugin. `buildLiurenChart(dayGanzhiIndex, offset, profile)` works without inventing an astronomical instant for printed ancient plates.

See the [Phase 5A report](../../tasks/phase5a-acceptance.md). Source interpretation disagreements and repository license-audit failures are reported separately from passing algorithm tests.

License: AGPL-3.0-only OR LicenseRef-DestinyCore-Commercial.
