> Historical phase ledger. The current defaults and resolved/unresolved Sprint B items are documented in [Sprint B sources](../../docs/SPRINT_B_SOURCES.md), which supersede the older outstanding-item list below.

# Phase 5B source ledger

Research date: 2026-12-11. This package is an independent implementation. No third-party Qizheng program or licensed astrological interpretation corpus was incorporated.

## Astronomical foundations

* [Astronomy Engine upstream](https://github.com/cosinekitty/astronomy), installed version 2.1.19, MIT. `GeoVector`, `Ecliptic`, `GeoMoonState`, `Rotation_EQJ_ECT`, `MassProduct`, `MakeTime`, and `e_tilt` provide the underlying time, vector and frame calculations. The shared seven-body API now lives in core L0; the western adapter calls that same API.
* Osculating lunar node derives from `h = r cross v`, ascending direction `(-h.y,h.x,0)`. Apogee derives from `e = (v cross h)/(GM_earth+GM_moon) - r/|r|`, using the opposite eccentricity direction. These are mathematical identities, not copied Qizheng code. Positions are instantaneous geocentric osculating quantities, not future node/apsis-event interpolation.
* Mean-node/mean-apogee policies require a secular model because Astronomy Engine does not expose a mean-node/apogee API. The lunar mean-element coefficients are mathematical data from Meeus, Astronomical Algorithms, second edition, chapter 47 (mean ascending node and perigee); engine TT and longitude nutation put them in the date frame. Formula provenance was checked against [the tabulated mean elements](https://kasmui.cloud/buku/index.php?key=QnVrdSAtIFB5dGhvbiB1bnR1ayBBc3Ryb25vbWkgSXNsYW0ucGRm) and [the upstream Astronomy Engine discussion of lunar arguments](https://github.com/cosinekitty/astronomy/discussions/339). No code from these secondary implementations is used. This mathematical supplement is explicit; it is not misrepresented as an Astronomy Engine mean-node function.
* Frozen independent seven-body references: `packages/destiny-core/tests/fixtures/astrology-80.json`, generated previously from `caelus@0.26.0` MIT embedded analytical data. Runtime Qizheng does not import Caelus. Tolerance: 60 arcseconds. Reference source, timestamps and expected values are preserved unchanged.

## Public-domain classical facts

* [Guolao/Zhangguo Xingzong transcript, first part](https://www.qiwentop.com/yizang/shu-shu/zhang-guo-xing-zong/1/): palace rulers and mansion-lord associations; book 2 ten-stem transformations, star/god tables and branch tables; book 5 candidate patterns. The classical text is public domain. Only facts and independently authored structural summaries are incorporated. Modern commentary and translations are not copied. The online transcript is not a facsimile collation and contains obvious OCR/transcription defects, especially in ancient numerical mansion data. Those defective numerical passages are **not** loaded as standards.
* [Second part](https://www.qiwentop.com/yizang/shu-shu/zhang-guo-xing-zong/2/): individual star discussions distinguish own-palace, temple degrees, mansion elevation, joy, and other states. Consequently this implementation does not conflate own-palace occupancy with a fully calibrated temple table.
* [Xingxue Dacheng, Siku edition](https://zh.wikisource.org/wiki/星學大成_(四庫全書本)/全覽): book 3 discusses palace strengths, motion, star/god examples and variants. Used to identify distinct concepts and disputed variants, not as an automatically corrected numerical oracle.
* [Qinding Yixiang Kaocheng, opening material](https://ctext.org/wiki.pl?chapter=511361&if=gb): explicitly discusses distance-star selection and the Zui/Shen ordering issue. This reinforces the need to specify exact edition, epoch, distance stars and coordinate convention before loading a mansion table.
* The user independently confirmed the positive ten-stem transformation sequence and Dongwei song durations in this chat. Those precise facts are implemented in the default Registry. Starting-age folding and Zhuluo specifics were expressly approved to remain configurable and pending collation.

## Source-backed interpretation versus numerical choices

Registry/evaluator separation is structural. Four named pattern rows currently have limited executable candidate predicates; five named rows are uncollated and return null. This does not amount to implementation of every condition in every classical passage. In particular a Venus/Mercury same-palace candidate omits seasonal and contextual adjudication. The nine labels are search/audit keys, not a claim that all nine classical patterns are fully resolved.

Orbs, station thresholds, nominal speed references, solar-proximity threshold, life-degree interpolation, time tolerance and custom limit-year arithmetic are transparent computational policies. They are not assigned public-domain authority merely because they are configurable.

The printed RAG example records only the text's Sun in Shi, Moon in Wei, and life palace in Hai/Shi observations. It carries `pending_collation` and no inferred historical timestamp. Its public-domain status concerns the original facts, not independent confirmation of the emperor's birth chart or the narrative's outcome.

## Outstanding collation

1. Exact ecliptic DMS boundaries for a specified Yixiang edition/epoch and the ancient fixed system; modern distance-star identities, proper motions and sidereal origin calibration.
2. Historically anchored standard 28-year Ziqi epoch, including elapsed-day convention and competing period choices. No built-in anchor is fabricated.
3. Dongwei entry-degree/sub-hour life-degree rules, nominal-age/calendar conversion, Zhuluo historical allocation/rates and Xiaoxian variants.
4. Complete six-state temple/prosperity/joy/fall tables, Tongluo definition, imbalance criteria and full success/failure conditions of the nine named patterns.
5. Complete Jiahou song variants, exact placement interpretations and mansion interpretation prose.
6. A corpus of independently collated complete historical charts. The current 80-case numerical set validates seven-body astronomy, not historical judgement.
