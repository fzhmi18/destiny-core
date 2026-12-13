# Tool reference

Schemas and examples below are generated from the shared Registry. Run `schema TOOL` for the exact current JSON Schema, including defaults and bounds. Tool input/output is identical across MCP, CLI and Skill. There are 12 tools; system selectors cover 12 traditional systems (cards includes tarot and lenormand).

## destiny_calculate_natal

Calculate natal evidence graphs.

Parameters: `time` (required): Birth time; `gender` (required): Gender for frozen core cycles; `systems` (required): Natal systems; `mode` (required): Trace mode; default lite; `ruleProfile` (optional): Default orthodox profile if omitted; `ruleOverlay` (optional): Declarative overlays validated by core.

```json
{
  "time": {
    "localIso": "1990-06-15T12:00:00",
    "ianaTimeZone": "Asia/Shanghai",
    "latitudeDeg": 31.23,
    "longitudeDeg": 121.47
  },
  "gender": "male",
  "systems": [
    "bazi"
  ]
}
```

## destiny_calculate_divination

Calculate a seeded or explicitly cast divination graph.

Parameters: `time` (required): object; `system` (required): Divination system; `questionDomain` (required): Required question domain; `castingInput` (optional): Explicit casting input; `seed` (optional): Deterministic seed; `mode` (required): Trace mode; default lite.

```json
{
  "time": {
    "localIso": "1990-06-15T12:00:00",
    "ianaTimeZone": "Asia/Shanghai",
    "latitudeDeg": 31.23,
    "longitudeDeg": 121.47
  },
  "system": "tarot",
  "questionDomain": "career_official",
  "seed": "example",
  "castingInput": {
    "spread": "timeline"
  }
}
```

## destiny_calculate_environment

Calculate environment and calendar evidence.

Parameters: `time` (required): object; `system` (required): Environment system; `input` (required): Frozen core input object; `mode` (required): Trace mode; default lite.

```json
{
  "time": {
    "localIso": "1990-06-15T12:00:00",
    "ianaTimeZone": "Asia/Shanghai",
    "latitudeDeg": 31.23,
    "longitudeDeg": 121.47
  },
  "system": "almanac",
  "input": {}
}
```

## destiny_project_kline

Project annual cycles with optional monthly detail.

Parameters: `graphHash` (optional): Connection-local cached hash; `natal` (optional): Stateless alternative to graphHash; `summaryOnly` (required): Default true omits monthly detail; `focusYears` (optional): At most 10 Gregorian years; `mode` (required): Trace mode; default lite.

```json
{
  "natal": {
    "time": {
      "localIso": "1990-06-15T12:00:00",
      "ianaTimeZone": "Asia/Shanghai",
      "latitudeDeg": 31.23,
      "longitudeDeg": 121.47
    },
    "gender": "male",
    "systems": [
      "bazi"
    ]
  }
}
```

## destiny_project_synastry

Compare two cached participant graphs.

Parameters: `graphHash` (optional): Connection-local cached hash; `natal` (optional): Stateless alternative to graphHash; `otherGraphHash` (required): Other participant graph hash; `scenario` (required): Relationship scenario.

```json
{
  "natal": {
    "time": {
      "localIso": "1990-06-15T12:00:00",
      "ianaTimeZone": "Asia/Shanghai",
      "latitudeDeg": 31.23,
      "longitudeDeg": 121.47
    },
    "gender": "male",
    "systems": [
      "bazi"
    ]
  },
  "otherGraphHash": "<cached participant hash>",
  "scenario": "romance"
}
```

## destiny_advise_naming

Evaluate a personal or brand name.

Parameters: `graphHash` (optional): Connection-local cached hash; `natal` (optional): Stateless alternative to graphHash; `kind` (required): Name kind; `surname` (optional): Surname; `givenName` (optional): Given name; `brandName` (optional): Brand name.

```json
{
  "natal": {
    "time": {
      "localIso": "1990-06-15T12:00:00",
      "ianaTimeZone": "Asia/Shanghai",
      "latitudeDeg": 31.23,
      "longitudeDeg": 121.47
    },
    "gender": "male",
    "systems": [
      "bazi"
    ]
  },
  "kind": "brand",
  "brandName": "Example"
}
```

## destiny_elect_auspicious

Rank candidate times for an activity.

Parameters: `activity` (required): Election activity; `candidates` (required): Candidate times; `participantGraphHashes` (required): Participants; `medicalWindow` (optional): Mandatory for cesarean.

```json
{
  "activity": "travel",
  "candidates": [
    {
      "localIso": "1990-06-15T12:00:00",
      "ianaTimeZone": "Asia/Shanghai",
      "latitudeDeg": 31.23,
      "longitudeDeg": 121.47
    }
  ],
  "participantGraphHashes": []
}
```

## destiny_compare_rule_profiles

Compare explicit rule profiles.

Parameters: `time` (required): object; `leftProfile` (required): object; `rightProfile` (required): object.

```json
{
  "time": {
    "localIso": "1990-06-15T12:00:00",
    "ianaTimeZone": "Asia/Shanghai",
    "latitudeDeg": 31.23,
    "longitudeDeg": 121.47
  },
  "leftProfile": {
    "profileId": "orthodox_ziping_quanshu_v1",
    "profileVersion": "1.0.0",
    "time": {
      "useTrueSolarTime": true,
      "ziHourSplitMode": "split_early_late_23",
      "yearPillarBoundary": "lichun_exact",
      "boundaryWindowMinutes": 15
    },
    "primitives": {
      "cangganTable": "yuanhai_standard",
      "changshengYinRule": "reverse_yin",
      "earthWaterCoPalace": "fire_earth_co_palace",
      "guirenTable": "jia_wu_geng_niu_yang"
    },
    "bazi": {
      "school": "ziping_pattern",
      "hourPillarUseTrueSolar": true,
      "dayunRoundingMode": "three_days_one_year_exact_minutes"
    },
    "ziwei": {
      "sihuaSchool": "quanshu_orthodox",
      "leapMonthPolicy": "split_15th",
      "earthSkyHorsePolicy": "month_branch"
    },
    "astrology": {
      "zodiacMode": "tropical",
      "houseSystem": "placidus",
      "dignityTable": "ptolemy_essential",
      "primaryDirectionKey": "naibod"
    },
    "qimen": {
      "juMethod": "chaibu",
      "panStyle": "zhuanpan_jiugong"
    },
    "fengshui": {
      "xuankongReplacementStarEnabled": true,
      "mountainWaterEnvironmentProvided": false
    }
  },
  "rightProfile": {
    "profileId": "orthodox_ziping_quanshu_v1",
    "profileVersion": "1.0.0",
    "time": {
      "useTrueSolarTime": true,
      "ziHourSplitMode": "split_early_late_23",
      "yearPillarBoundary": "lichun_exact",
      "boundaryWindowMinutes": 15
    },
    "primitives": {
      "cangganTable": "yuanhai_standard",
      "changshengYinRule": "reverse_yin",
      "earthWaterCoPalace": "fire_earth_co_palace",
      "guirenTable": "jia_wu_geng_niu_yang"
    },
    "bazi": {
      "school": "ziping_pattern",
      "hourPillarUseTrueSolar": true,
      "dayunRoundingMode": "three_days_one_year_exact_minutes"
    },
    "ziwei": {
      "sihuaSchool": "quanshu_orthodox",
      "leapMonthPolicy": "split_15th",
      "earthSkyHorsePolicy": "month_branch"
    },
    "astrology": {
      "zodiacMode": "tropical",
      "houseSystem": "placidus",
      "dignityTable": "ptolemy_essential",
      "primaryDirectionKey": "naibod"
    },
    "qimen": {
      "juMethod": "chaibu",
      "panStyle": "zhuanpan_jiugong"
    },
    "fengshui": {
      "xuankongReplacementStarEnabled": true,
      "mountainWaterEnvironmentProvided": false
    }
  }
}
```

## destiny_master_workbench

Project a master workbench from evidence.

Parameters: `graphHash` (optional): Connection-local cached hash; `natal` (optional): Stateless alternative to graphHash; `include12ShichenRectification` (required): Compare 12 birth hours.

```json
{
  "natal": {
    "time": {
      "localIso": "1990-06-15T12:00:00",
      "ianaTimeZone": "Asia/Shanghai",
      "latitudeDeg": 31.23,
      "longitudeDeg": 121.47
    },
    "gender": "male",
    "systems": [
      "bazi"
    ]
  }
}
```

## destiny_lookup_canon

Retrieve public-domain clauses in the requested language.

Parameters: `clauseKeys` (required): Batch clause keys; `locale` (required): Language default zh.

```json
{
  "clauseKeys": [
    "kernel:boundary.shichen_crossing"
  ],
  "locale": "en"
}
```

## destiny_search_rag_cases

Retrieve top-K cases by graph signature.

Parameters: `graphHash` (optional): Connection-local cached hash; `natal` (optional): Stateless alternative to graphHash; `topK` (required): Top K default 5.

```json
{
  "natal": {
    "time": {
      "localIso": "1990-06-15T12:00:00",
      "ianaTimeZone": "Asia/Shanghai",
      "latitudeDeg": 31.23,
      "longitudeDeg": 121.47
    },
    "gender": "male",
    "systems": [
      "bazi"
    ]
  },
  "topK": 5
}
```

## destiny_verify_ai_claims

Verify structured claims or Fact DSL against a graph.

Parameters: `graphHash` (optional): Connection-local cached hash; `natal` (optional): Stateless alternative to graphHash; `text` (optional): Chinese prose or Fact DSL node[ID].field = scalar; `claims` (optional): Structured AI claims.

```json
{
  "natal": {
    "time": {
      "localIso": "1990-06-15T12:00:00",
      "ianaTimeZone": "Asia/Shanghai",
      "latitudeDeg": 31.23,
      "longitudeDeg": 121.47
    },
    "gender": "male",
    "systems": [
      "bazi"
    ]
  },
  "text": "node[bazi:b1:natal_chart].missing = true"
}
```

## RuleProfile enums

Use complete profile objects; the schema rejects unknown fields. Entries without ruleProfile inputs use handler defaults; do not invent override arguments. Plugin-specific options are governed by their plugin contracts.

`time.ziHourSplitMode`: `split_early_late_23`, `roll_day_at_23`, `roll_day_at_00`

`time.yearPillarBoundary`: `lichun_exact`, `lunar_new_year`

`primitives.cangganTable`: `yuanhai_standard`, `sanming_extended`, `mangpai_simplified`

`primitives.changshengYinRule`: `reverse_yin`, `same_as_yang`

`primitives.earthWaterCoPalace`: `fire_earth_co_palace`, `water_earth_co_palace`

`primitives.guirenTable`: `jia_wu_geng_niu_yang`, `jia_yang_wu_geng_niu`

`bazi.school`: `ziping_pattern`, `qiongtong_tiaohou`, `ditiansui_balance`, `blind_zuogong`

`bazi.dayunRoundingMode`: `three_days_one_year_exact_minutes`, `traditional_day_round`

`bazi.hemispherePolicy`: `preserve_equatorial_month`, `invert_southern_month`

`bazi.silingSchool`: `yuanhai`, `sanming`

`ziwei.sihuaSchool`: `quanshu_orthodox`, `zhongzhou_flying`, `qintian_self_transform`, `beipai`

`ziwei.leapMonthPolicy`: `split_15th`, `as_current_month`, `as_next_month`

`ziwei.earthSkyHorsePolicy`: `month_branch`, `year_branch`

`astrology.zodiacMode`: `tropical`, `sidereal_lahiri`, `sidereal_fagan_bradley`

`astrology.houseSystem`: `placidus`, `whole_sign`, `koch`, `alcabitius`, `regiomontanus`, `porphyry`, `equal`

`astrology.dignityTable`: `ptolemy_essential`, `dorothean_triplicity_lilly`

`astrology.primaryDirectionKey`: `naibod`, `ptolemy_one_degree`, `solar_arc`

`qimen.juMethod`: `zhirun`, `chaibu`, `maoshan`, `yinpan`

`qimen.panStyle`: `zhuanpan_jiugong`, `feipan`

## Transport examples

```sh
node skills/destiny-core/scripts/run-destiny.mjs list-tools --json
node skills/destiny-core/scripts/run-destiny.mjs schema destiny_calculate_natal
node skills/destiny-core/scripts/run-destiny.mjs call destiny_calculate_natal --input-file natal.json
node skills/destiny-core/scripts/run-destiny.mjs session --stdin
```

Session input is one `{ "tool": "destiny_calculate_natal", "input": {...} }` JSON object per line. The first calculation must precede cached-hash references, especially otherGraphHash. Each response is one unchanged Tool envelope. Session errors set a nonzero final exit code and processing continues. EOF ends the process. A cache hit is scoped to this process, with at most 64 graphs.

## Plugin school dictionaries

These are plugin profile values, not additional top-level Tool arguments. The shared Phase 6A handlers currently use plugin defaults; do not imply that adding a field to castingInput changes their rule profile. Read MCP destiny://meta/rule-profiles to inspect actual defaults when available.

- Liuren shehaiPolicy: `depth_then_mengzhongji`, `mengzhongji_direct`; monthGeneralPolicy: `zhongqi_solar_term`, `true_sun_longitude`; dayNightBoundary: `mao_you_fixed`, `local_sunrise_sunset`.
- Qizheng zodiacAndMansionBasis: `tropical_yixiang_mansion`, `sidereal_true_mansion`, `ancient_fixed_mansion`; limitSystem: `dongwei`, `zhuluo`, `both`; nodePolicy: `true_node`, `mean_node`. Default mansion basis is `tropical_yixiang_mansion`.
- Taiyi epochSystem: `tongzong_baojian`, `jinjing_shijing`, `custom_epoch`; calcMode: `year`, `month`, `day`, `hour`, `life_chart`; geometrySchool: `jinjing_v3`, `rendao_698`; yearBoundary: `lichun`, `civil_january`. Unsupported life-chart assertions must retain the natal-method boundary.

Meihua needs an explicit supported cast, for example `{"cast":{"method":"direction","upperPalace":1,"lowerPalace":9,"moving":2}}`; an RNG cast is not supported by that engine. Fengshui input needs `sittingDegrees` in [0,360), for example `{"sittingDegrees":0}`. These objects are passed as castingInput and input respectively, without changing the shared Tool schema.
