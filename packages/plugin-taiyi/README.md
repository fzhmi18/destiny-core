# @destiny-core/plugin-taiyi

Independent dual-licensed Taiyi calculation plugin, version 1.2.0. TY1–TY4 are executable. Current release validation: [v1.2.0 acceptance gates](../../tasks/v1.2/gates.json).
This release provides a verified foundation, **not the complete requested master-grade classical corpus**.

```ts
import { executeDestinyDag, runInvariantChecks } from 'destiny-core/graph';
import {
  taiyiPlugin, TaiyiRuleProfileSchema, createTaiyiWorkbench,
} from '@destiny-core/plugin-taiyi';

const profile = TaiyiRuleProfileSchema.parse({
  epochSystem: 'tongzong_baojian', calcMode: 'hour',
  middlePalacePolicy: 'skip_five', dunPolicy: 'winter_summer_solstice',
});
const graph = executeDestinyDag({
  time: { localIso: '2024-08-12T10:30:00', ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.23, longitudeDeg: 121.47 },
  plugins: [taiyiPlugin], systemOptions: { taiyi: profile }, mode: 'full',
});
const checks = runInvariantChecks(graph, { plugins: [taiyiPlugin] });
const workbench = createTaiyiWorkbench(graph);
```

`canon-zh`, `canon-en` and `rag-cases` are optional. The plugin does not import them.
There are no Node built-ins, network access, additional dependencies or AGPL code in this implementation.

| Profile field | Default / contract |
| --- | --- |
| `epochSystem` | `tongzong_baojian`; also `jinjing_shijing`, `custom_epoch` |
| `customEpochOffset` | Required exclusively for custom epochs; safe integer added to CE year |
| `jinjingEpochBasis` | `requested_constant` uses the requested 10,153,917 offset; `siku_724_anchor` uses 1,936,557. These are explicitly different textual conventions |
| `calcMode` | `year`; also `month`, `day`, `hour`, `life_chart` |
| `middlePalacePolicy` | `skip_five`; `include_five` is an uncollated variant, returns null counts when Taiyi occupies five |
| `dunPolicy` | `winter_summer_solstice`; half-open intervals switch at the L0 UTC event, without rounding to a calendar day |
| `yearBoundary` | `lichun`; optional `civil_january` |
| `dayAnchorEpoch` | Explicit modern calibration: Gregorian 2000-01-07, JDN 2451551, accumulated day 708047281; date and sexagenary phase validated |
| `dayEpochOffset` | Optional deprecated custom override; otherwise derives 705595730 from the published daily anchor; L0 rollover adaptation remains recorded |
| `countDirection` | `classical_clockwise`; `follow_dun` explicitly enables reversed Yin count traversal as a variant |
| `longCountThreshold` | 16 as requested; 11 selects the different Jinjing v6 threshold |
| `geometrySchool` | `jinjing_v3` or `rendao_698`; compound predicates retain their different source definitions |
| `rendaoEpoch` | Explicit `{ anchorYear: 1684, ancestorFen: 133235450, annualFen: 3652425 }`; safe integer customization |
| `feifuSchool` | `rendao_697_daily_snapshot`; independent daily heaven count, never an annual Feifu claim |
| `hourDoorCounterBasis` | `l0_accumulated_hours`; ancient mean-calendar absolute calibration remains pending |

The current requested solstice policy is applied to **all four temporal modes**.
Classical annual/monthly examples generally use Yang; therefore a summer annual chart
under this profile must not be presented as a literal reproduction of those examples.
Printed bureau calculation is available independently through `buildTaiyiLayout(bureau, dun)`.

TY1 retains accumulated years/months/days/hours, the selected counter, bureau, Ji/Yuan,
all accumulation formulas, exact solstice boundaries, L1 coordinates and Taiyi-specific
deity labels. Months use Zi-based Jie boundaries and exclude leap-month double counting.
Hours are full `(days - 1) * 12 + hour + 1` accumulated values, with the same 720-hour
residue as the L0 day/hour pillars; they inherit the daily anchor limitation.

Taiyi uses its own nine-palace numbering: Qian=1, Li=2, Gen=3, Zhen=4,
center=5, Dui=6, Kun=7, Kan=8, Xun=9. It is not the ordinary Luoshu map.
The eight numbered ring stations and eight interstitial branch stations remain distinct.
The sixteen coordinates reuse L1 without mutating its deity labels. Angles are schematic,
not measured geographic azimuths.

TY2 gives three independent traversal ledgers and six general placements. Numbered
origins use their own value; interstitial origins contribute one; subsequent numbered
stations are summed before Taiyi. An origin coincident with Taiyi contributes its own
number. The general uses the units digit, or modulo nine for exact tens; the deputy
uses `(general * 3) % 10`. Eye and Taiyi-palace Yin/Yang harmony are exposed separately
from number categories. Harmony and repeated-number flags may coexist
because the source itself lists overlapping categories.

Auxiliaries currently implement seven placements using the separate Jinjing v5 epochs:
Junji/Chenji/Minji use CE+284287; Sishen/Tianyi/Diyi/Zhifu use CE+2637.
The latter traverse **twelve** stations, including Jiang/Mingtang/Yutang; these are not
silently coerced onto the sixteen-spirit ring. Feifu uses the independently computed
Arts 697 daily heaven count: Chen-start twelve-station path, three counts per station,
36-count cycle. Its counter basis is explicit alongside the seven annual backgrounds.
Annual and hourly duty doors plus four separate Taiyi/host/guest/fixed plates are
implemented. Hourly duty uses the L0 accumulated-hour residue over 120, 30 hours per
duty; equivalence to the ancient absolute Shishi counter has not been established.

TY3 evaluates versioned declarative geometric predicates, with every hit retaining its roles,
coordinates, source section and classical/candidate status. It covers masking, four
striking distances, eye/general pressure, crossed general and eye/general obstruction,
imprisonment, opposition, enclosure and two independently sourced Siguodu definitions.
Tixie uses an explicit flanking convention; full semantic collation of all printed
examples remains pending. Rendao evaluates actual twelve-branch lodged coordinates,
including its five-count Siguodu clause. Strategic states and temporal transitions
retain all concurrent evidence. Seasonal rescue and final classical victory remain pending.
The count difference and action-review signals are **modern heuristics**, not calibrated
win probabilities. No favorable direction is invented when the requisite rules are missing.
The next exact solstice is a calendar transition signal, not a promised event date.

For `life_chart`, pass `systemInputs: { taiyi: { gender: 'male' } }` (or `female`) and
a known hour to obtain the source's sky/ground mapping, life/body branches, twelve human
palaces and Yangjiu intervals. The source has **twelve human palaces bearing sixteen
spirits**, not sixteen human palaces. Missing gender/hour is rejected explicitly.
Natal accumulation uses exact rational arithmetic with the independently configurable
ancestor epoch, equal-term fraction and exposed L0 term/date boundary adaptation.
All sixteen spirit placements, their sky/ground coordinates, Yangjiu and Bailiu
major/minor inclusive age intervals are supplied, including native center-five general
lodging. Day-stem/branch Huayao tables are supplied; year-stem/Pianlu/dignity collation
remains pending. Printed arithmetic contradictions are retained in the evidence.
An annual bureau is never relabeled as a natal chart. The required
`taiyi_life_chart_classical_heuristic` limitation is present.

TY4 provides profile/input provenance, ledgers, pending rules and geometric hit IDs.
`createTaiyiWorkbench` packs the actual DAG dependency closure and exposes RAG signatures
and AI-claim verification; `compareTaiyiProfiles` executes two actual DAGs and returns
their core GraphDiff. L5 replays all four payloads and metadata, respecting lite evidence
stripping and the core confidence ceiling. Pass the plugin to `runInvariantChecks`.

Regression data contains 96 printed bureau rows: 72 Yang and 24 Yin. **92 rows match all
recorded placements and both counts directly; four source disagreements are frozen as
disagreement tests**, retaining the web witness values, not edited into agreement.
Facsimile collation of all four is complete: Yin 11 is a web transcription error
(facsimile 26); three others are genuine printed numerical variants. Thus 93/96 match
the facsimile-corrected witness. They are
not 96 historical outcome validations or 96 complete charts with all auxiliary rules.
See [SOURCES](SOURCES.md) and the [acceptance report](../../tasks/phase5c-acceptance.md).

`taiyiPluginStub` now aliases the real plugin. The old placeholder token is removed.
Legacy `accumulationScale` must agree with `calcMode`; `enableRendaoNatal: true` requires
`life_chart`. Unknown keys and obsolete `epochConstantSchool` options are rejected.

License: AGPL-3.0-only OR LicenseRef-DestinyCore-Commercial.

## Sprint B additions

The three year-stem Huayao rows are separately transcribed from facsimile page 48 and evaluated with the actual natal year stem. Strategy now includes structured `classicalAdvantage` count and obstruction evidence, plus a separate modern operational state. Obstruction does not establish a classical draw or winner. See [sources and exact limitations](../../docs/SPRINT_B_SOURCES.md).
