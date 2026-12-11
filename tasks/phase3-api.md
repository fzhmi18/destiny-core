# Phase 3 API and rule boundaries

Use `executePhase3Dag` to opt into the six Phase 3 systems. `buildPhase3Steps` can instead be appended to an existing Phase 2 execution through `customSteps`. Both accept a resolved L0 time context and never apply a second solar correction. Every active B system requires a valid `QuestionDomain`.

```ts
import {
  executePhase3Dag,
  packEvidence,
  projectMasterWorkbench,
  runInvariantChecks,
  verifyAiClaims,
} from 'destiny-core';

const graph = executePhase3Dag({
  time: {
    localIso: '2026-12-11T12:00:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.2,
    longitudeDeg: 121.5,
  },
  questionDomain: 'wealth_investment',
  seed: 'replayable-session-id',
  systems: {
    liuyao: { cast: { method: 'rng' } },
    qimen: { bureauMethod: 'chaibu', plateMethod: 'zhuanpan', centerLodge: 'kun2' },
    meihua: { cast: { method: 'numbers', upper: 1, lower: 8, moving: 1 } },
    cards: { spread: 'grand_tableau' },
    almanac: true,
    fengshui: { sittingDegrees: 0 },
  },
});

const report = runInvariantChecks(graph);
const evidence = packEvidence(graph, ['liuyao:response']);
const workbench = projectMasterWorkbench({ graph });
const claims = verifyAiClaims(graph, [{
  claimId: 'period',
  assertionPredicate: {
    kind: 'node_field_equals',
    nodeId: 'fengshui:chart',
    field: 'period',
    expected: 9,
  },
  claimedConfidence: 'derived',
}]);
```

`systems.fengshui.completionTime` is the property's actual completion anchor. If omitted, it defaults to the request time; pass it for an older building. `overlayTime` independently controls annual/monthly stars and observation-period timeliness. Bearing is the **sitting** direction, north = 0 degrees, increasing clockwise. Current replacement-bearing output is an explicitly unresolved lower-chart preview; `chartMethod: 'replacement'` throws.

Standalone engines are exported from the package root and the six existing system subpaths. Election is also exported from `destiny-core/projectors/auspicious`.

## Casts and cards

Six-coin-result arrays are bottom to top: 6 = moving yin, 7 = static yang, 8 = static yin, 9 = moving yang. RNG casts draw three independent binary coins per line. Number casting uses early-heaven upper/lower trigram numbers and one moving-line number; positive numbers wrap to 1–8 and 1–6. Time casts explicitly take lunar year branch, lunar month/day and hour branch. Meihua direction casts take noncentral Luoshu palace numbers.

Marriage inquiries default to wealth and emit a role ambiguity. Supply `usefulRelative: 'official'` when the requested role calls for an officer; the domain alone cannot identify the spouse/partner role reliably.

Tarot spreads: `timeline`, `celtic_cross`, `choice`, `relationship_mirror`. Lenormand spreads: `lenormand_3`, `lenormand_5`, `lenormand_9`, `grand_tableau`. The tableau uses **9×4** geometry and records row, column, diagonal, mirror and knight links. Major arcana and Lenormand elements are explicitly `unassigned`; the current element profile covers tarot minor suits. Lenormand never uses reversals.

## Election and medical metadata

`projectAuspicious` consumes 1–4096 caller-provided candidate L0 instants and up to 16 participant Bazi graphs. Participants require B1 and B6 evidence. Selection retains every candidate, hard exclusion and signed score item; only eligible candidates appear in `ranked`. An empty intersection is reported rather than replaced with a fictional shared useful element. Directions/colors are useful-element mappings, not a complete classical climate-adjustment system.

To embed election in the graph, pass `systems.almanac: { election: { activity, candidates, participants, ... } }`. The resulting `almanac:election` node depends on the calendar node and full participant graph snapshots. Evidence packing includes those snapshots. Election activity and common useful elements enter the RAG signature.

Activities are `marriage`, `opening`, `earthwork`, `moving`, `contract`, `travel`, `cesarean`. Cesarean mode additionally requires `childGender` and a finite, nonempty, half-open `medicalWindow` with `clinicianApproved: true`. Outside-window candidates remain visible but cannot win. Eligible birth candidates include the actual Bazi and first three Dayun steps; their ratings are explicitly heuristic B6 element-weight averages. Mandatory metadata prohibits delaying urgent care or treating this as medical advice and makes no outcome guarantee. Embedding this mode also emits `CESAREAN_MEDICAL_PRIORITY` into the graph and evidence pack.

## Confidence and source status

Structural graph facts use `derived`; response windows, Meihua stages and election scores use `heuristic`. Unsupported natural-language claims retain the existing L5 fail-closed behavior. No prediction-specific Chinese parser was added. Use structured predicates for Phase 3 facts.

Canon has 218 matching Chinese/English keys. The 100 stem-pair keys and 81 star-pair keys currently provide structural indices with `interpretationStatus: 'pending_collation'`, **not complete classical verdicts**. Jia rows require xun-specific instrument resolution. `publicDomainVerified` concerns the referenced old work/original summaries, not completion of textual collation or prediction validation.

Unsupported alternatives currently throw: Qimen `zhirun`, `feipan`, legacy `yinpan`, and Xuan Kong `replacement`. They are not silently mapped to the default school. Explicit Phase 3 Qimen options override corresponding legacy rule-profile options.
