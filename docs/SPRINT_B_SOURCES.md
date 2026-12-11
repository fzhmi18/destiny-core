# Sprint B sources and computational conventions

Research date: 2026-12-11, Asia/Shanghai. Registry facts were encoded independently;
no third-party metaphysics implementation or modern interpretation corpus was copied.
Ancient original passages are public domain. A transcript witness is not a facsimile
collation. New prose in both canon packages is independently authored.

## Qimen

- [Tongzong, volume one](https://zh.wikisource.org/wiki/奇門遁甲統宗), sections
  on Chaosheng/Jieqi and Zhirun: Jia/Ji five-day heads, fifteen-day terms,
  intercalation by repeating Mangzhong or Daxue before a solstice. The executable
  calendar declares a **nine elapsed civil-day** advance threshold. Inclusive day
  counting in historical examples is not silently equated with elapsed days.
  L0 day rollover is inherited. Solar-term day projection uses the equation of
  time at each event, not a frozen equation of time from the casting instant.
- [Qimen Zhigui volume five](https://www.shidianguji.com/zh/book/CADAL02031557/chapter/1l6y1gmimdctq),
  Shigan Keying: complete effective Yi-through-Gui 81-cell name/meaning witness.
  Tongzong and Yanbo cross-witness major formations, rather than supplying a
  falsely attributed complete 100-independent-verdict table. Geng/Ren's short
  obstruction name is an explicit naming cross-reference; the v5 passage supplies
  its travel/message meaning without that heading.
- There are nine instruments, not ten: the 19 Jia-containing API cells are
  executable aliases. Each Jia is converted using the supplied current xun's
  Wu/Ji/Geng/Xin/Ren/Gui, and the result carries both requested and effective keys.
- The user explicitly approved **project_luoshu_skip_center_gates_v1**. Nine
  stars/instruments translate through numbered palaces, eight gates skip center,
  and eight spirits proceed forward/reverse with Yang/Yin. This is not represented
  as a complete recovered Tao flying edition. Names and omens are historical
  classifications, not observations of modern outcomes.

## Xuankong

[Shenshi Xuankong Xue](https://www.shicihui.com/zh-tw/book/shenshixuankongxue)
supplies the period, mountain/water and terrain-conditioned framework. The
[Xuan Kong Mizhi transcript](https://dao.time.actor/xuankong-mizhi) supplies the
distinction between receiving/losing qi, favorable stars losing force and
unfavorable stars gaining force. Its ancient edition is itself not established
by that website; it is a cross-witness, not a certified Shen facsimile.

The new 81 ordered records are **compositions of nine star images and period
principles**, not 81 claimed verbatim ancient aphorisms. Mountain/household and
water/wealth signals remain ordered. Current, next and second-future stars are
treated as timely; other stars are retired under this explicit timeliness policy.
Both timely gives favorable, one timely gives mixed, neither gives adverse.
Non-applicable replacement-chart previews remain unresolved. External landform
is always a separate observability limitation. A full row-by-row Shen ancient
commentary collation is **not** established by this compositional registry.

## Qizheng

### Mansions

[Huangchao Tongzhi volume 19](https://www.shidianguji.com/zh/book/CADAL01022243/chapter/1lmsgvm4oclk6)
records all 28 Qianlong-nine/Jiazi mansion palace positions, at **minute** precision.
The default is this named 1744 transcript witness, not a claim to have collated the
original Yixiang table to seconds. Xu is Aries; following signs correspond to You,
Shen, Wei, Wu, Si, Chen, Mao, Yin, Chou, Zi, Hai. Integer arcseconds retain exact
half-open boundaries and one 360-degree circuit. Jiao/Wei/Liu have cross-witness
OCR/transcription discrepancies, recorded as limitations.

The nominal January 1 epoch for the 1744 annual table and a 365.25-day elapsed year
are computational policies. The source gives annual eastward precession of 51
arcseconds; this linear historical model is not a modern proper-motion catalog.
The immutable base epoch plus cumulative applied shift makes staged and direct
replay agree, including fractional-arcsecond steps.

The exported `ANCIENT_QIZHENG_PROFILE` uses the Han width sequence quoted in
[Chouren Zhuan Sibian](https://www.shidianguji.com/zh/mid-page/7555622905675481115):
Jiao 12, Kang 9, Di 15, Fang 5, Xin 5, Wei 18, Ji 11.25, Dou 26, Niu 8,
Nv 12, Xu 10, Wei 17, Shi 16, Bi 9, Kui 16, Lou 12, Wei 14, Mao 11, Bi 16,
Zui 2, Shen 9, Jing 33, Gui 4, Liu 15, Xing 7, Zhang 18, Yi 18, Zhen 17.
Normalization from 365.25 ancient units to 360 and alignment to the Qing Jiao
origin are explicit **project comparison conventions**. These equatorial widths
are not misrepresented as independently measured tropical ecliptic boundaries.
Explicit caller tables are never replaced merely because their IDs resemble defaults.

### Ziqi

- [Qing Shi Gao 50](https://ctext.org/wiki.pl?chapter=655175&if=en) identifies
  the preceding Guihai winter solstice, **1743**, and next midnight; it gives
  seven palaces, 17 degrees, 50 minutes, 14 seconds, 53 wei and daily motion
  **126.720777 arcseconds**.
- [Qing Shi Gao 48](https://daizhige.org/史藏/正史/清史稿/卷048.html) starts
  palace zero at winter solstice; [Shixian units](https://www.shidianguji.com/book/LS0025/chapter/1kt95eigybktl)
  use 60 wei per second. Thus equinox-origin longitude is
  `(270 + 210 + 17 + 50/60 + (14 + 53/60)/3600) mod 360`
  = **137.8374675925926 degrees**.
- L0 places that solstice on Gregorian 1743-12-22. Converting its following local
  midnight by **modern fixed UTC+8 policy** gives `1743-12-22T16:00:00Z`.
  This is an explicit modern conversion, not proof of the historical Beijing
  apparent/mean-time-to-UTC offset. Period is `1296000 / 126.720777` days, rather
  than silently changing the rate to exactly 28 modern years.

### Dignities and limits

[Guolao volume five](https://guolaoxing.com/archives/4906) explicitly assigns the
seven luminaries their own four mansions for Shengdian. This is separate from
[volume fifteen's palace verses](https://guolaoxing.com/archives/4934) for Rumiao,
Wang, Xi, Le and forbidden placements, and the four remnants' Dianyuan palace
variant. These are source-transcribed selected passage rules. An unasserted cell
means **no assertion in the selected registry**, not a theorem that the star can
never have that dignity in any edition. `coverage` exposes that distinction.
Complete degree-by-degree temple sub-tables across all editions are not claimed.

The user approved named project conventions where the request differs from
[the limit song](https://64gua.com/index.php?c=son&id=1557&s=book): wealth 4.5 versus
the source variant 5. Project durations total 100 years. Remaining life-palace
degrees times 0.5 gives the first period; other durations follow the selected
allocation. Years use elapsed configured days, not nominal lunar ages.

The three default comparison paths start at life degree plus 0/120/240 degrees,
each advancing 360/28 degrees per configured year. They are **project paths**, not
the universal classical Zhuluo algorithm: the
[historical traversal witness](https://www.shidianguji.com/zh/book/DZ0466/chapter/1lp2905ukcu80)
uses planet-dependent palace years. Explicit starts, rates, absolute/life-relative
basis and entry-age models remain overridable. Requesting an unresolved start
policy does not accidentally activate the default project model.

## Liuren

The seven final contextual Bifa clauses have strict optional `castingContext`
inputs. They describe disputed transmission selection (93), seeking/avoiding and
void (94), apparent hexagram control (95), a relevant category outside the
transmissions (97), an unsolicited category (98), repeated questioning with
auspices (99), and danger already occurring with ominous signs (100).
These are contextual applicability classifications, not seven new geometric
outcome guarantees. Caller observations remain evidence. Missing fields produce
`missing_context`, false observations produce `not_matched`, and matches publish
the exact context fields. Existing intrinsic missing facts retain their original
three-valued predicate semantics.

## Taiyi

[Jinjing volume one](https://zh.wikisource.org/wiki/太乙金鏡式經_(四庫全書本)/卷01)
records accumulated day 707501061 for the ancient Jia-Shen example.
[Gujin Lvli Kao 65](https://www.shidianguji.com/zh/book/SK1520/chapter/1l94yktaexogf)
disputes lunar day eight versus nine. Accordingly the explicit daily default is a
**modern cycle calibration**: Gregorian 2000-01-07, JDN 2451551, assigned accumulated
day 708047281, difference 705595730. Date/JDN and sexagenary phase are validated.
This preserves the selected cycle without claiming proven continuous ancient
chronology. The deprecated direct offset remains an explicit custom override.

[Jinjing 3](https://zh.wikisource.org/wiki/太乙金鏡式經_(四庫全書本)/卷03) and
[Jinjing 6](https://zh.wikisource.org/wiki/太乙金鏡式經_(四庫全書本)/卷06) supply
obstruction and greater/lesser count evidence. Counts give conditional host/guest/
equal tendencies. Obstructions do not by themselves establish a winner or draw;
classical adjudication is unresolved while a separate modern operational field
may indicate stalemate. Fixed count evidence is retained. Full seasonal rescue
and specific winning-table adjudication remain limitations.

[The original Arts 698 page 48](https://zh.wikisource.org/wiki/Page:Gujin_Tushu_Jicheng,_Volume_478_(1700-1725).djvu/48)
was inspected from the retained facsimile image. The year-stem heavenly office,
stem-origin and parent rows are independent of the day-stem table. Sparse Pianlu
and temple-attendant table disagreements remain openly recorded.

## Review and verification scope

An independent adversarial review found five actionable issues: rounded precession
path dependence, discarded custom tables, ignored start policy, obstruction/draw
conflation and palace/mansion ascent conflation. All five received fixes and
regression coverage. The user elected to skip an additional cross-model review.
No lint thresholds, test exclusions or licensing checks were relaxed.

This document explicitly distinguishes executable completion from historical
collation. Passing software gates does not establish the unclaimed facsimile,
row-by-row commentary or universal-school coverage described above.
