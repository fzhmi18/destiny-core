# DestinyKLine 无损接入规范

日期：2026-12-11。目标计算版本 `destiny-core@1.0.0`，**发布审计尚有失败项，不代表已经发布**。
本文依据本机 `../DestinyKLine` 的实际源码，只规定适配，不修改该仓库。
现有 `mingyu-core` 与新核心的算法不同；“无损”指原始输入、旧结果、证据、限制与版本均可追溯和回滚，
不承诺两套评分数值相等。全部声明见 [API.md](API.md)，尺寸见 [BUNDLE_SIZES.md](BUNDLE_SIZES.md)。

## 精确模块映射

| DestinyKLine 当前入口 | 新子路径与实际导出 | 适配责任 |
|---|---|---|
| `packages/kline-engine/src/single.ts`：`generateKline`；旧 `mingyu-core/bazi` 的 `baziCalculator/getYearInfo/getLuckCycleForDate` | `destiny-core/kernel`：`resolveCanonicalTimeContext`；`destiny-core/graph`：`executeDestinyDag`；`destiny-core/systems/bazi`：`baziPlugin`；`destiny-core/projectors/kline`：`projectBaziKline/verifyKlineSeriesInvariants` | 每次请求独立 L0 上下文；按新 B6 与大运交接计算，保留旧结果供对照 |
| `packages/kline-engine/src/synastry.ts` | `destiny-core/projectors/synastry`：`projectBaziSynastry`；多体系入口 `projectMultiSystemSynastry`（以 API 声明为准） | 双方各一完整图；关系类型、授权和展示字段继续由应用持有 |
| `apps/api/src/modules/chart-sync/kline-wealth.ts`、`kline-wealth-bazi*.ts`、`kline-wealth-ziwei.ts`；契约 `packages/shared-types/src/kline-wealth.ts` | `destiny-core/systems/bazi` 的 B4/B5/B6 与静态诊断；`destiny-core/graph` 的 `executePhase2Dag`；`destiny-core/projectors/kline` 的 `annualBars[].domainScores`；`destiny-core/projectors/workbench`：`projectMasterWorkbench` | **仓库没有独立 `packages/kline-wealth` 包**；财富段位、万元区间、文案与 UI 分桶是产品策略，留在 API 层，不能冒充核心计算事实 |
| `packages/prompt-orchestrator/src/context.ts`：`buildPromptPackage(method,facts,options)`；`messages.ts/compact.ts/runtime.ts` | `destiny-core/verifier`：`packEvidence/EvidencePacker`；`destiny-core/projectors/workbench`：`projectMasterWorkbench`；`@destiny-core/canon-en`：`createCanonEnLoader`；`@destiny-core/canon-zh`：`createCanonZhLoader` | 从图证据闭包构造 facts，不拼接整库古文；保留 question、focus、castAt、角色与提示版本 |
| `packages/ai-verifier/src/index.ts`：`verifyReadingAnswer/verifyFengshuiAnswer/verifyCompatibilityAnswer` | `destiny-core/verifier`：`verifyAiClaims`；`destiny-core/graph/invariants`：`runInvariantChecks` | AI 输出结构化 `StructuredAiClaim[]` 后核验；现有敏感内容/多人角色校验继续并行执行；新核验不等同于旧返回契约 |
| `apps/web/src/workers/chart.worker.ts`：`handlers[feature](input)` | 每个 feature 动态导入对应 `destiny-core/systems/*`；八字额外使用 graph/plugin；图统一 `serializeDestinyGraph` | 保留 worker 请求与响应、授权检查、候选时辰专用路径和错误码；禁止请求间调用全局 calendar.configure |

具体 feature 到子路径：`bazi`→`systems/bazi`，`ziwei`→`systems/ziwei`，`astrolabe`→`systems/astrology`，
`liuyao`→`systems/liuyao`，`qimen`→`systems/qimen`，`meihua`→`systems/meihua`，
`tarot/lenormand`→`systems/cards`，`almanac`→`systems/almanac`，`fengshui`→`systems/fengshui`。
需要统一图时采用 `executePhase2Dag` 或 `executePhase3Dag`，不要把多个图的节点直接拼接。
`liuren/qizheng/taiyi` 的插件目前仍有占位能力，不能切换成完整引擎；`vedic/runes/numerology/oracle/ssgw`
等没有同等核心实现的 feature 继续走旧适配器。

## 输入、时间和分歧必须保留

将旧 BirthInput 显式转换为 `CanonicalTimeInput`，不要传 `Date` 后依赖进程默认时区。
保留原始墙钟、IANA 时区或明确 UTC 分钟偏移、经纬度、历法、闰月、性别、时刻精度、DST 折叠选择。
`timezoneOffsetMinutes`→`explicitUtcOffsetMinutes`，经纬度→`latitudeDeg/longitudeDeg`，
`localIso` 使用无时区后缀的墙钟字符串；已有 UTC 时间先按指定偏移转换，不可再次当当地时间解析。
未知时辰传 `timePrecision: 'unknown_hour'`；不可补中午并把信心升为 exact。

应用适配层存储完整 `RuleProfile`，明确真太阳时、子时换日、立春/正月初一、藏干表、司令、起运舍入和流派。
只做一次真太阳时校正，保留 `trueSolarAudit`；新 Worker 只接收原始输入和 profile，独立解析。
命例原始四柱和非完整日期不等价于民用出生输入，不可把案例库的 storage anchor 用于真人 K 线。

```ts
import { executeDestinyDag, serializeDestinyGraph } from 'destiny-core/graph';
import { baziPlugin } from 'destiny-core/systems/bazi';
import { projectBaziKline, verifyKlineSeriesInvariants } from 'destiny-core/projectors/kline';
import { DEFAULT_ORTHODOX_PROFILE } from 'destiny-core/types';

const graph = executeDestinyDag({
  time: { localIso: '1990-06-15T12:00:00', explicitUtcOffsetMinutes: 480,
    latitudeDeg: 31.2, longitudeDeg: 121.5 },
  ruleProfile: DEFAULT_ORTHODOX_PROFILE,
  mode: 'full', plugins: [baziPlugin], systemInputs: { bazi: { gender: 'male' } },
});
const series = projectBaziKline(graph, { mode: 'full', startAge: 0, endAge: 100 });
const issues = verifyKlineSeriesInvariants(series);
const graphJson = serializeDestinyGraph(graph);
// 由应用适配器映射为旧 KlineResult；保留 graphJson、完整 series 和 issues。
```

## KlineResult 字段映射与不可丢弃的内容

当前 `packages/shared-types/src/kline.ts` 是 strict schema：`points` 必须 101 项，months 每项 12 项，
`engineVersion` 固定字面量 `1.0.0`。因此不能直接往旧结果塞图或随意修改 engineVersion。

| 旧字段 | 新来源 / 处理 |
|---|---|
| `birthYear` | `series.birthGregorianYear`；跨年真太阳时差异需留审计 |
| `points[].age/year` | `annualBars[].age/gregorianYear` |
| `ganZhi/dayun` | `ganzhiYearCode/activeLuckCode`；旧显示汉字须通过应用词典转换，原 ASCII code 另存 |
| `open/high/low/close` | 同名字段；不得重新归一化或用旧 0.65/0.35 公式覆盖新计算 |
| `dimensions` | `domainScores.career/wealth/relationship` 对应同名旧字段，`domainScores.vitality`→旧 `health`（活力启发式，不是医学状态）；缺失时不补 50 冒充计算 |
| `months` | `monthlyTrajectory` 的 `solarMonthOrder`→月份标签、`ganzhiCode`→ganZhi、`score`→score；保存 `monthBranchIndex/pillar/triggerDelta` 到 sidecar，不从年度 OHLC 生成伪月线 |
| `events/volume` | 由 `provenance.specializedWindows` 等有证据事件生成显示标签与数量；没有事件不编造 |
| `cycles` | `dayunBars` 是大运粒度；与旧童限、交接拆段的 cycles 不完全同构，新增 sidecar 保存原序列，旧字段由明文版本化适配策略生成 |
| `wealthProfile` | 应用层财富策略的版本化结果；所有 B6 依据和限制保存到 sidecar |
| `timeBoundary` | 根据 `boundaryAlerts/observabilityLimitations` 生成本地化提示，完整结构保留 |

推荐数据库 sidecar：`rawInput`、旧结果、`adapterVersion`、`coreVersion`、完整 profile、
`profileHash`、`graphJson`、`graphHash`、`ragSignature`、`series`、`overlayBindings`、限制列表、
`canonVersion` 与案例引擎 generation。旧接口稳定，新的 graph 协议单独升版本。
缓存键至少包含原始输入规范哈希、完整 profile 内容哈希、coreVersion、overlay 内容哈希、模式和 projector options；
不能只用 profileId 或某个 no-op overlay 的命中数量。

## Worker、证据和 AI 核验

现有响应 `{ id, feature, ok: true, result }` 与 `{ id, ok: false, error }` 保持兼容。
候选时辰 `birthCandidateJobSchema` 分支、`WORKER_CANDIDATE_FAILED`、`WORKER_INVALID_INPUT`、
`WORKER_SYNASTRY_ENTITLEMENT` 与 `WORKER_CALC_FAILED` 的行为继续保留。
合盘仍在计算前请求 `/api/v1/kline/synastry-access`，不可用新纯计算库绕过授权。
只对已切换 feature 移除 `mingyu-core/calendar.configure`；未切换 feature 留在原隔离路径。

跨线程传原始输入及 `serializeDestinyGraph` 的 JSON，图的 query 方法和时间 Symbol brand 不是 wire 协议。
接收端不能直接把 JSON 断言成可执行图。先校验 schema/版本与 `computeDestinyGraphHash`，
再使用原始输入重建 L0 和整图、比较 graphHash，取得本地 `query` 与时间 brand。
该规范选择重新计算以免信任未验证的图；若未来增加无重算的 hydrate API，需单独做不可信输入校验。

`packEvidence(graph, ids)` 会包含依赖闭包、边端点与参与节点，保留 `packHash/graphHash` 和 limitations。
私有 overlay 的释义从独立私有表按 clauseKey 查找，不写回公共 canon，也不能把私有断语标为原书证据。
让模型返回 `{ claimId, assertionPredicate, claimedConfidence }`，按 `verifyAiClaims` 逐条给出
verified 与 mismatchReasonClauseKey。未知自然语言继续未核验；“模型自述有依据”不构成验证。

## 五语种路由与 zero-CJK 门禁

实际 locale 集：`packages/shared-types/src/locales.ts` 的 `zh-CN / zh-TW / en / ja / ko`。

| Locale | 原典语义底表 | UI/AI 文案策略 |
|---|---|---|
| zh-CN | `@destiny-core/canon-zh.createCanonZhLoader()` | 应用中文词典，保留 clauseKey 与 source 状态 |
| zh-TW | 同上 | 应用繁体词典；不得转换计算 token、哈希或 clauseKey |
| en | `@destiny-core/canon-en.createCanonEnLoader()` | 使用 termEn/summaryEn/sourceWorkEn；English 上下文不得回退中文原文 |
| ja | canon-en 作为无汉字语义底表 | 应用日语词典或明确的英文回退；核心目前没有独立日语全文 canon |
| ko | canon-en 作为无汉字语义底表 | 应用韩语词典或明确的英文回退；核心目前没有独立韩语全文 canon |

五语种路由不等于五套原典释文已经翻译。zero-CJK 约束 English 包与英语提示通道，
不禁止日语/韩语/中文 UI 使用本语言字符。使用 `interpretationStatus`；`pending_collation/structural_only`
条目不能在任何语言中升级为 `source_verified`。未找到 clauseKey 时返回结构化 missing 状态，不能偷换中文。

执行 `node scripts/check-zero-cjk.mjs` 扫描 canon-en 全部 TS/JSON 源；接入方还须对英语 facts、
渲染文本、错误消息及 extraEntries/私有释义检查 Han/Hiragana/Katakana/Hangul 和全角标点。
哈希在本地化之前计算，语言切换不得改变图和 RAG 指纹。

## 绞杀者迁移及回滚

1. 冻结 DestinyKLine 当前输入与结果样本，覆盖 DST、晚子时、未知时辰、立春边界、交运和财富策略；
   在 sidecar 建立版本字段，保留旧 worker 与 legacy core，先补适配器契约测试。
2. 将原始输入转换、时区与 profile 选择独立成应用 adapter；后端和 Worker 使用同一实现，禁止依赖全局 configure。
3. 对八字与 K 线启动 shadow 双算；UI 继续使用旧结果，记录节点、B6、时刻、OHLC、事件的语义差异。
   先审阅差异来源再切流，不能以 graphHash 与旧结果不同判为失败——旧引擎没有相同图协议。
4. 先内部账号、再小比例、最后按 feature 全量；通过 feature flag 路由到新适配器。
   每次切换核对旧 strict schema、101/12 数量、OHLC 不变量、完整证据、五语种缺键和 Worker/Node 新图哈希一致。
5. 接 prompt-orchestrator 的 evidence pack 与 canon loader，再并行运行新旧 verifier；
   保留旧角色、医疗和内容策略。新增模型结构化声明的拒绝路径必须能阻断展示或触发重试。
6. 案例 JSONL 在 PostgreSQL staging 中按 [案例说明](../packages/rag-cases/README.md) 导入，
   校验 manifest 后原子切换 generation；检索过滤 system、engine generation 和 outcome 标注状态。
7. 观察稳定后删已切换 feature 的旧计算依赖。未支持 feature 保留旧路由。
   回滚只切 feature flag 与案例 generation；不删 sidecar、不覆盖历史结果、不重写旧缓存。

完成条件：新 feature 的 Node/Worker 固定样本图哈希全等；全部旧请求/响应 schema 测试通过；
五语种不会丢事实和限制；每个评分变化都有显式策略版本；失败可恢复旧路由。
当前仓库审计不能代替 DestinyKLine 实际接入后的联调和端到端测试。
