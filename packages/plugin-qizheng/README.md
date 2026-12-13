# @destiny-core/plugin-qizheng

Phase 5B, dual licensed, ESM, Node/Web Worker compatible. Version 1.2.0. Current release validation: [v1.2.0 acceptance gates](../../tasks/v1.2/gates.json).

This release implements the deterministic astronomy, explicit configuration and four-node plugin pipeline. Sprint B adds executable named mansion, Ziqi, dignity and limit baselines; historical edition limits remain explicit. `pending_collation` is part of the public result, not an implicit replacement with modern or guessed values. See [Sprint B sources and conventions](../../docs/SPRINT_B_SOURCES.md) and [SOURCES.md](SOURCES.md) and the [acceptance report](../../tasks/phase5b-acceptance.md).

```ts
import { executeDestinyDag, runInvariantChecks } from 'destiny-core';
import {
  qizhengPlugin,
  DEFAULT_QIZHENG_PROFILE,
  createQizhengWorkbench,
} from '@destiny-core/plugin-qizheng';

const graph = executeDestinyDag({
  time: {
    localIso: '2024-08-12T10:30:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.2304,
    longitudeDeg: 121.4737,
  },
  plugins: [qizhengPlugin],
  systemInputs: { qizheng: { gender: 'male', targetTransitYear: 2025 } },
  systemOptions: { qizheng: DEFAULT_QIZHENG_PROFILE },
});
const checks = runInvariantChecks(graph, { plugins: [qizhengPlugin] });
const workbench = createQizhengWorkbench(graph);
```

`gender` is required and retained in QZ4. It does not silently choose an uncollated directional limit rule. Unknown hours and disabled L0 true solar correction are rejected. The plugin consumes the canonical UTC instant, corrected hour branch and observer-derived solar altitude; it never applies a second time correction.

## Four nodes

| Node | Available outputs |
| --- | --- |
| QZ1 | Eleven named slots; seven apparent geocentric positions; true/mean lunar nodes and apogee; optional linear Ziqi; life/body palaces, twelve human palaces, DMS, mansion offsets when calibrated; ten-stem transformations and sourced star/god tables |
| QZ2 | Directed, non-exclusive En/Yong/Chou/Nan labels for palace/degree anchors; geometric conjunction, opposition, trine and configured Dingdu; own-palace and mansion-lord occupancy; six-state configurable dignity evaluator; declarative pattern audit |
| QZ3 | Six diagnostic factor groups, medical disclaimer, configured Dongwei periods, mansion crossings and annual table; custom three-path positions; annual Tai Sui/transformations, snapshots and bracketed transit events |
| QZ4 | Complete input/profile, pending list, formula, EvidencePacker dependency closure, RAG signature, GraphDiff and L5 replay helpers |

Graph edges include directed elemental relations, pair geometry and timestamped transit contacts. Their presence is not a prediction of an actual life event.

## Explicit profile

`QizhengRuleProfileSchema` is strict: unknown keys and invalid enums are rejected. Exported `DEFAULT_QIZHENG_PROFILE` includes every setting. Caller overrides should spread that object, then pass the full result through the schema. Schema parsing does not certify a caller's source claims.

* `zodiacAndMansionBasis`: `tropical_yixiang_mansion`, `sidereal_true_mansion`, `ancient_fixed_mansion`. Baseline records are exported in `QIZHENG_CALIBRATION_REGISTRY`. The default is a named 1744 minute transcript with declared linear precession. `ANCIENT_QIZHENG_PROFILE` selects normalized ancient widths and explicit project origin alignment; sidereal mode requires a caller catalog.
* `mansionRegistry`: null, or `{ registryId, source, calibrationStatus, coordinateFrame, boundaries }`. Boundaries are exactly 28 `{ code, startArcseconds }` entries in L1 Jiao-to-Zhen order. Endpoints are integer arcseconds in `[0,1296000)`; adjacent starts define half-open intervals. Duplicate boundaries, wrong mansion identities and circuits exceeding exactly 360 degrees are rejected. Ancient widths are rescaled only in the explicitly named project comparison profile; caller tables are preserved.
* `siderealOffsetDeg` and `siderealOffsetSource`: explicitly supplied. Sidereal tables require `fixed_sidereal` coordinates. Other modes require zero offset and tropical coordinates. `mansionRegistryFromJ2000` projects a caller-supplied audited catalog through Astronomy Engine's precession/nutation transform at a requested instant. It does not supply distance-star identities, proper motions or an independently calibrated ayanamsa. A fixed offset/table is not an automatic multi-epoch sidereal solution.
* `nodePolicy`: instantaneous osculating ascending node, or a secular mean-node polynomial using engine TT/nutation. Ketu is always the antipode of Rahu.
* `lilithPolicy`: instantaneous osculating lunar apogee, or secular mean perigee plus 180 degrees. True apogee is not the longitude at the next future apogee event. Longitude is projected into the ecliptic; no fictitious zero latitude is assigned to the apogee.
* `ziqiEpochPolicy`: default `qing_1743_calibration` uses the disclosed 1743 epoch, sexagesimal conversion and rate-derived cycle. Legacy `guolao_standard_28y` still permits an absent anchor. `custom_epoch` requires the complete explicit `ziqiEpoch` object below. Missing standard anchor yields `longitudeDeg: null`, not zero.
* `huayaoTable`: 10 rows Jia..Gui, each 10 columns `tianlu, tianan, tianfu, tianhao, tianyin, tiangui, tianxing, tianyin_seal, tianqiu, tianquan`. `tianyin_seal` means the seal transformation, distinct from shade. `huayaoSource` identifies caller overrides. Default follows the user-confirmed public-domain positive sequence.
* `dignityRules`: explicit star/state, optional sign/mansion filters, half-open degree interval, source and calibration status. Degree is within the mansion when a mansion filter is present, otherwise within the sign. Uncollated rules return unknown; an empty registry does not mean every dignity is false. Own-palace occupancy is kept separate from the narrower historical temple-degree rules.
* `limitSystem`: `dongwei`, `zhuluo`, `both`. `limits` stores all durations, entry-age policy, explicit linear degree-fold model, year length, annual table horizon, and optional three starting longitudes/rates. The selected project durations total **100 years**, versus the older 100.5-year verse variant; default first-period folding is 0.5 years per remaining life-palace degree. See below.
* `motion`: centered 0.1-day speed; explicit station threshold, nominal speed references, fast ratio and solar proximity threshold. Flags are independently recorded. These are configurable numerical classifications, not a certified historical velocity table. Solar proximity is not physical occultation.
* `geometry`: explicit conjunction, opposition, trine and same-degree orbs. Configured Dingdu requires the same mansion and the same-degree orb. The historical Tongluo definition remains uncollated.
* `dayAltitudeThresholdDeg`: default 0 degrees, compared directly with **L0's solar altitude** (including L0's refraction convention). It deliberately does not copy L0's sunrise-event `isDaytime` boolean.
* `transitSearch`: explicit step (1 hour to 1 day), root tolerance (1 millisecond to 60 seconds). Search has a 20,000-step execution bound.

### Custom Ziqi

```ts
const profile = {
  ...DEFAULT_QIZHENG_PROFILE,
  ziqiEpochPolicy: 'custom_epoch' as const,
  ziqiEpoch: {
    anchorUtcIso: '2000-01-01T12:00:00Z',
    anchorLongitudeDeg: 0,
    periodDays: 10227,
    source: 'EXAMPLE ONLY: replace with your calibrated epoch citation',
    calibrationStatus: 'custom' as const,
  },
};
```

That example is not a traditional standard epoch. Formula:

`longitude = normalize(anchorLongitudeDeg + (utcMs - anchorMs) / 86400000 * 360 / periodDays)`.

UTC elapsed days, anchor, period and source are preserved. 10,227/10,228-day choices are caller decisions; neither is silently imposed as the unique historical convention.

### Life degree and limits

Life palace uses the requested solar-palace-at-birth-hour counting rule. The current life-degree model keeps the Sun's within-sign degree with the L0 hour branch. It is explicitly named `sun_degree_with_L0_hour_branch`; sub-hour interpolation and alternatives require collation. It is not an astronomical ascendant derived from latitude.

The default supplies a degree-fraction model and produces twelve Dongwei periods. An explicit unresolved start policy suppresses periods. Supply a positive entry age, or `{ referenceDegree, yearsAtReference, yearsPerDegree }`; entry age then equals `yearsAtReference + (lifeDegreeInSign - referenceDegree) * yearsPerDegree`. This is an explicit custom model, not a certified traditional folding rule.

The first life-palace duration becomes that entry age; other song durations remain unchanged. Conservation is `sum(configuredYears) - configuredYears[0] + entryAge`. The first arc runs from the configured life degree to its sign boundary, followed by full-sign arcs. Dates use elapsed configured `yearDays` from birth, not lunar nominal age. Output includes palace transitions, exact proportional mansion crossings, Gregorian UTC year labels and yearly positions to `annualTableHorizonYears`.

Zhuluo accepts three starting longitudes and three rates. `zhuluoPositionsAtAge` evaluates those three linear paths. The user-authorized default supplies three life-relative offsets 0/120/240 degrees and three 28-year comparison paths, including annual slices. These are named project conventions, not a complete classical planet-dependent Zhuluo algorithm. Xiaoxian is also explicitly uncollated.

Annual slices use exact Lichun bounds. Uniform samples and bracketed roots are separate. Bracketed roots locate exact longitude equality to natal life degree or configured moving limit (including opposition); root tolerance describes numerical time isolation, not ephemeris accuracy. Grazing contacts inside one scan step may be missed. There is no claim of exhaustive astronomical event coverage.

## Workbench, synastry and L3

* `compareQizhengProfiles` runs the actual DAG twice and returns `GraphDiff`.
* `compareQizhengCharts` requires matching zodiac frames and exposes both directions of palace/degree elemental relations and cross-chart conjunction contacts. It does not produce a compatibility probability.
* `qizhengNeutralEvidence` supplies provenance-bearing structural theme evidence. `synthesizeQizhengEvidence` delegates to the existing L3 shared theme/facet and real temporal-intersection engine. Supply adjudicated polarity/facet evidence from Qizheng, Bazi, Ziwei and astrology; raw star presence is not silently converted into positive/negative life claims.
* L5 reconstructs the foundation, rules, diagnostic factors, limits, transit nodes and relation evidence from L0 and the explicit profile/input. Missing/extra nodes or altered payloads/edges fail replay. Core graph-hash checks remain in effect.

## Canon and cases

Both canon packages now contain 621 matching Qizheng keys: 69 Sprint B baseline/dignity entries plus the existing 552 entries: 100 ten-stem transformations, 132 palace landing indices, 308 mansion landing indices, nine named pattern entries and three boundary/relation entries. Landing prose is explicitly `pending_collation`, not a completed annotated classical translation. Pattern matches marked `structural_only` are candidate geometries; absent predicates remain null.

`rag-cases/data/qizheng-printed-example.json` records a public-domain Tang-emperor chart fragment as printed mansion observations, without inventing a Gregorian birth date or outcome. `indexPrintedQizhengCase` hashes and indexes those facts separately from computed modern charts.

Regression includes 80 frozen independent astronomical reference instants, seven bodies each, at a documented 60-arcsecond tolerance. These are astronomical cross-checks reused from the existing independently generated Phase 2 corpus, not 80 newly collated historical natal charts. Additional tests cover nodes/apogee geometry, epochs, boundaries, polar altitude, rules, limits, evidence and tampering. DMS output precision is not a claim of arcsecond physical accuracy.

## Migration

`qizhengPluginStub` remains as an alias of the real plugin. The `qizheng:stub:phase0` token is removed. Old `mansionCoordinateSystem` and `ziqiEpochSchool` keys are rejected: choose the explicit new profile rather than silently translating incompatible assumptions. `QizhengOptionsSchema` and `QizhengOptions` are deprecated aliases for the new schema/type.

License: AGPL-3.0-only OR LicenseRef-DestinyCore-Commercial. No dependency, Node builtin, runtime network fetch or private Qizheng implementation was added.
