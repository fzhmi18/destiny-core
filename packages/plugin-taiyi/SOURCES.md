> Historical phase ledger. The current defaults and resolved/unresolved Sprint B items are documented in [Sprint B sources](../../docs/SPRINT_B_SOURCES.md), which supersede the older outstanding-item list below.

# Taiyi clean-room source record

Consulted 2026-12-11 (Asia/Shanghai). Only original public-domain text and numerical
facts were used. No third-party Taiyi software, implementation, AGPL repository or
modern translation was copied. Numerical fixtures were transcribed independently of
the evaluator. Online transcriptions are reference witnesses. The four bureau-table
disagreements have now been checked visually against a scanned original; this does
not establish classical predictive validity or complete every natal-table collation.

| Witness | Implemented use |
| --- | --- |
| [Jinjing Siku v1, oldid 773927](https://zh.wikisource.org/w/index.php?title=太乙金鏡式經_(四庫全書本)/卷01&oldid=773927) | Epoch witness; Ji/Yuan, Taiyi and Wenchang cycles, Jishen/Hesheng, monthly Jie convention, solstice switching, annual duty doors |
| [Jinjing Siku v2](https://zh.wikisource.org/wiki/太乙金鏡式經_(四庫全書本)/卷02) | Taiyi nine-palace numbering, deity names, count origin/traversal and Dayi→palace-nine 16-count example; number categories |
| [Jinjing Siku v3, oldid 773933](https://zh.wikisource.org/w/index.php?title=太乙金鏡式經_(四庫全書本)/卷03&oldid=773933) | Geometric predicates; 72 Yang and first 24 Yin printed bureau fixtures |
| [Jinjing Siku v5](https://zh.wikisource.org/wiki/太乙金鏡式經_(四庫全書本)/卷05) | Separate auxiliary epochs; three foundations, four spirit stations |
| [Jinjing Siku v6](https://zh.wikisource.org/wiki/太乙金鏡式經_(四庫全書本)/卷06) | Three deficiencies and alternative long/short cutoff |
| [Tongzong v2](https://www.shidianguji.com/zh/book/NGJ892411999009267118912/chapter/1lny51y8jhzb4) | Shiji/Dingmu rotation, count endpoint, exact-tens modulo-nine and deputies |
| [Tongzong v7](https://www.shidianguji.com/zh/book/NGJ892411999009267118912/chapter/1lny528zm2srn) | Diyi cross-reference and CE 714 Junji at Wu example |
| [Arts collection v698, Taiyi Rendao](https://zh.wikisource.org/zh-hans/欽定古今圖書集成/博物彙編/藝術典/第698卷) | Twelve human palaces, sky/ground, life/body and Yangjiu; printed Xinwei/Yin-hour example |
| [Arts collection v697](https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第697卷) | Rendao ancestor/year/equal-term arithmetic, 720/72/12 counts, sixteen spirit rules including Feifu, independent heaven-count 57 example |
| [Original Volume 478 page 48](https://zh.wikisource.org/wiki/Page:Gujin_Tushu_Jicheng,_Volume_478_(1700-1725).djvu/48) | Visually checked day-stem and branch Huayao table; page image retained under tasks/phase5c-collation |

The Tongzong-series offset 10153917 is registered explicitly. The related printed
CE 1624 accumulated 10155541 anchor appears in the [Arts collection v688](https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/藝術典/第688卷).
The requested `jinjing_shijing` 10153917 constant is a requested variant, not attributed
to Jinjing v1's literal CE 724 accumulated 1937281 witness. Choose `siku_724_anchor` for
offset 1936557. Their difference is a multiple of 360: the main 72/18/12 cycles agree,
while the absolute accumulation and independent auxiliary conventions must remain visible.

The daily JDN offset is an uncollated candidate derived from the ancient daily example
and modern calendar comparison, not an independently facsimile-verified continuous
chronology. Its numeric value and any L0 sexagenary alignment are both exposed.

## Frozen printed disagreements

| Dun / bureau | Printed field | Formula result | Independent ledger |
| --- | --- | --- | --- |
| Yang 39 | host 25 | 35 | 1+1+8+3+4+9+2+7 |
| Yang 50 | host 6 | 16 | 1+2+7+6 |
| Yin 11 | guest 36 | 26 | 1+3+4+9+2+7 |
| Yin 15 | guest 29 | 25 | 7+6+1+8+3 |

All other recorded placement/count fields remain asserted. None of these printed
values is overwritten or promoted to a verified historical outcome. The test suite
asserts both the printed value and the independently auditable arithmetic difference.
The original web-witness fixture values remain unchanged. The separate
`taiyi-facsimile-collation.json` records PDF SHA-256, page numbers, image evidence,
literal readings and cross-witnesses; the rebuilt RAG attaches the resulting status.
Yang 39 PDF page 111 reads 25; Yang 50 page 112 reads 6; Yin 15 page 117 reads 29.
These three are confirmed printed numerical variants, not web transcription errors.
Yin 11 page 117 reads 26, so its web value 36 is a transcription error. Direct complete
row matches are 92/96 against the frozen web witness and 93/96 after facsimile correction.

The scanned source is [Taiyi Jinjing Shijing, volume 1](https://commons.wikimedia.org/wiki/File:SSID-12326977_太乙金鏡式經_1.pdf),
SHA-256 `80eeab12dcb53e2ed0281ccfff910e49806852ee14f0bc1ad1c4c2f4f7368892`.
The corresponding page images are retained in `tasks/phase5c-collation`.

## Rendao internal arithmetic disagreements

The 1688 example's listed addends total 153099418.75 Fen, not its stated
153100418.75. Literal rational evaluation yields heaven/earth/human 189/45/9,
whereas its diagram says 188/44/8. Both facts are exposed; there is no year-specific
exception. The Xinwei/Gengyin Bailiu example uses an earth Nayin value and retreat
result inconsistent with its general number table, then assigns a Ren growth origin
and three-year travel inconsistent with its own general stem and decade rules.
The implementation selects the explicit general rule and retains those disagreements.
Ancient equal-term arithmetic combined with modern L0 date boundaries is labeled an
adaptation, not a proven ancient calendar-to-UTC conversion.

## Remaining collation

Ancient hourly Shishi absolute calibration; complete year-stem/Pianlu/dignity tables;
all printed Tixie example semantics; conflicting Rendao examples; seasonal rescue and
final victory; continuous ancient daily calendar anchor. Executable additions include
Feifu, four door plates, count polarity, obstruction combinations, versioned compound
predicates, independent natal arithmetic, sixteen spirit placements and Bailiu.
Missing rules are not represented by name-only placeholders returning false.
