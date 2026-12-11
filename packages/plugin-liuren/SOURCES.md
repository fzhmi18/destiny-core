# Clean-room source ledger

Implementation date: 2026-12-11. Numeric conventions: Jia=0, Zi=0, sexagenary Jia-Zi=0. No competing Liuren implementation was used as an algorithm or golden oracle. L0/L1 and the established plugin/DAG/evidence interfaces are reused from this repository. All English labels and explanatory summaries in canon-en were independently written for this change. Shehai retains both endpoints in its visible walk but counts harms only in transit, after departure and before arrival at home. This matches both the Ding-Mao five-harm example and the Jia-Wu Chen/Shen one-harm examples in Daquan vol.7.

Public-domain originals:

- [Liuren Daquan, vol.1](https://zh.wikisource.org/wiki/六壬大全/1): stem lodging, nine methods, generals and spirits.
- [Vol.7](https://zh.wikisource.org/wiki/六壬大全/7): nine-method examples, Shehai depth, Fuyin, Fanyin, three lights, wonders and standards.
- [Vol.8](https://zh.wikisource.org/wiki/六壬大全/8), [vol.9](https://zh.wikisource.org/wiki/六壬大全/9), [vol.10](https://zh.wikisource.org/wiki/六壬大全/10): derivative patterns and host/guest structures.
- [Vol.11](https://zh.wikisource.org/wiki/六壬大全/11), [vol.12](https://zh.wikisource.org/wiki/六壬大全/12): Bifa hundred headings and structural explanations. The duplicate 53 in the online contents is normalized to 52 using the exposition. The titles preserve the contents' textual variants; no modern marginal notes are copied.
- [Fixed original-theory text](https://github.com/garychowcmu/daizhigev20/blob/4a6d6f2088825f132521d848c2ea86cf9c9a7620/易藏/术数/六壬指南.txt), Git blob `0e983e20076e93ea8be0295024780ab05e27d460`: Zhinan vols.1–2. This file's table of contents mentions case volumes but its body does **not** include those volumes.
- [Fixed case transcription witness](https://github.com/garychowcmu/daizhigev20/blob/4a6d6f2088825f132521d848c2ea86cf9c9a7620/易藏/术数/六壬指南注解.txt), Git blob `d9d5fdac107e6cda8e2746718d2e88531667d91b`: used solely to extract original historic headings and printed numerical plate facts. Modern commentary, annotations, added case examples, medical interpretations and modern historical explanations are excluded from distributed data. In particular the added Liu Chuanlu whistle and Yang Mingye shopping examples are excluded. The source witness itself is not redistributed as part of the case package.

Case curation:

1. Identify original `占验` headings and the three printed transmission rows.
2. Parse day and the four-lesson columns. Infer the plate offset from the **printed** first lesson and classical stem lodging. Read all expected lesson uppers and transmissions from print. Do not call production code to create expectations.
3. Preserve source commit/blob/line, question heading, printed facts and limitations. Do not reverse-infer a Gregorian instant, birthplace, sunrise boundary or participant birth data.
4. Replay independently. 117 plates reproduce under explicit profiles. Two of those match the direct seasonal-position policy; their profile attribution is a compatibility interpretation, not an assertion that the original author named that policy.
5. Preserve four discordant records in `liuren-collation-pending.json` (not accepted golden cases). Three have nonrotational printed lesson columns, and one opposing plate disagrees with both supported Shehai policies. Four further original cases lacked an unambiguous automatic transcription and are not included. Thus 117 + 4 pending + 4 not transcribed = 125 original headings. The two modern additions are outside that count.

The golden set validates four lessons and transmissions against a pinned textual witness. It is **not** a facsimile-level collation of all editions or independent historical verification of the reported outcomes. All case records are `printed_plate_only`. The JSONL signature builder checks the independent expectations before indexing them.

Images for the 12-by-12 general matrix use the Zhinan original's named positions; Sky and Tiger's Si/Hai positions use Daquan vol.1. These are historical symbolic names, not observable causal conclusions. Bifa predicates are conservative structural variants. `context_required` is an explicit unresolved result, never interpreted as a negative or silently converted into a hit.

Source works are public-domain originals. Implementation and independently authored summaries are MIT. Public accessibility alone is not taken as permission to copy modern editions or translations.
