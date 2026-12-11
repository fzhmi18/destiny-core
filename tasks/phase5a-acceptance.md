# Phase 5A 验收报告

日期：2026-12-11（Asia/Shanghai）。分支：`codex/phase5a-plugin-liuren`。插件版本：`@destiny-core/plugin-liuren@0.2.0`。

## 结论

**Phase 5A 实现与回归产物已交付；typecheck、lint、test、build 均通过。严格许可证门禁未通过，不能据此宣布所有验收门禁全绿。**

许可证审计实际检查 256 个已安装包，其中 21 个超出仓库 `MIT / ISC / Apache-2.0` 白名单，包含 BSD、BlueOak 等存量开发依赖；未修改白名单，也未新增依赖。该问题在 Phase 4 报告中已有记录。本次没有合并到主分支、发布 npm 或打正式 release tag。

## 交付与接入

| 项目 | 交付结果 |
| --- | --- |
| 独立插件 | `packages/plugin-liuren`；以 `liurenPlugin` 挂载 `MetaphysicsSystemPlugin`，canon/cases 为可选外置包 |
| 显式流派 | 四项严格枚举配置及默认值；Zod 拒绝未知字段。完整配置进入 LR1/LR4 和图哈希 |
| LR1 | 月将加时、天地盘、寄宫、四课、九宗门取传；涉害逐宫路径、步数、受克明账和裁定；天将、旬遁、六亲、空亡、年命及核心神煞 |
| LR2 | 九宗门基础方法 + 37 个衍生课体；百法 100 条登记，93 条结构谓词可执行；命中独立证据节点、ruleRefs、clauseKeys |
| LR3 | 日干 × 日支 × 初中末 × 可用年命的有向生克网；十个显式问题域的类神候选/主锚点/救忌；有理由明账的候选公历日窗 |
| LR4 | 涉害工作台、四课三传、百法命中、GraphDiff、EvidencePacker、RAG 签名及结构化 AI 事实核验 |
| 双语 canon | 100 法正文标题、37 课体定义、9 种取传方法、12×12 天将乘神象名与释义；英文包零 CJK |
| 原典回归 | 117 条《指南》原书例盘；固定提交/blob/行号，四课与三传独立印刷期望值；2 条采用显式直取流派配置 |
| 案例索引 | 117 条 JSONL、输入/产物/插件包哈希 manifest、`indexLiurenClassicalCase`；不为古例虚构公历起课时刻 |
| L5 | 课盘可重放、十二支双射、寄宫与三传一致性、天将顺逆及遁干/六亲/空亡重算；反例测试验证篡改会失败 |

运行源码无 Node 内置模块、无联网取数、无 `Math.random`。复用 L0 的时空、太阳黄经、中气、日出日落、极昼夜状态与 `SeededRng`，不再次修正真太阳时。原语与取传规则表、声明式条件和运行执行器分离；没有放宽 ESLint 门禁或增加 disable 指令。

接入示例与全部输入口径见 [插件 README](../packages/plugin-liuren/README.md)。洁净室资料、版本差异和古例筛选过程见 [SOURCES.md](../packages/plugin-liuren/SOURCES.md)。旧 `liurenPluginStub` 名称保留为真实插件别名；Phase 0 参数及 stub token 迁移说明已写入 README。

新增的 core 接口仅涉及合作问题域、其六爻穷尽映射及 Liuren 观测限制码。显式更新旧 RAG 的核心引擎指纹并重建：原有 **194 条 cases.jsonl 字节未变化**，两次独立重建一致；只有 engine-lock 与 manifest 的引擎指纹更新。没有把新例盘混写进旧案例集。

## 自动化验证

| 检查 | 结果 | 证据 |
| --- | --- | --- |
| 全 workspace typecheck | 7 个包全部通过 | `phase5a-typecheck-*.log` |
| 全 workspace build | core + 6 个包全部 ESM/DTS 构建通过 | `phase5a-build-*.log` |
| 全量 ESLint | **0 errors / 0 warnings** | [lint](phase5a-lint.log) |
| 全量 Prettier 检查 | 通过 | [format](phase5a-format-check.log) |
| 全量测试 | **33 文件、989 测试通过** | [测试与核心覆盖率](phase5a-core-coverage.log) |
| core 覆盖率 | 行 **98.29%**、分支 **91.23%** | [summary](phase5a-core-coverage.json) |
| Liuren 专项覆盖率 | 行 **99.61%**、分支 **95.35%**、函数 **100%** | [summary](phase5a-plugin-coverage.json) |
| 双流派穷举 | **720 × 2 = 1440** 标准课，零遗漏、零崩溃，九宗门均覆盖 | [穷举审计](phase5a-exhaustive.json) |
| 贵人/天将 | 每个标准课分别检查两首贵人歌与昼夜排布的十二将排列 | 同上 |
| 古例黄金集 | **117** 例四课及三传逐条回放通过，期望值来自原书印刷表 | [数据](../packages/rag-cases/data/liuren-classics.json)、`classical.test.ts` |
| 百法原典断言 | 引从、递生递克、胎财生死气、墓关、内战等独立结构例，兼有阴性与语境未知反例 | `rules.test.ts` |
| 边界与确定性 | 中气精确切换、日出前后、卯酉切换、报数、活时、固定种子抽签、未知时刻拒绝、各问题域 | `boundaries.test.ts` |
| AI 核验与证据 | 真事实通过、错事实失败、夸大置信度失败；包含全部 42 条年命关系边及依赖闭包 | `integration.test.ts` |
| 同构对比 | **32/32** 配置/模式对比，序列化结果字节一致 | [Node/browser bundle audit](phase5a-isomorphism.json) |
| 新 RAG 重放 | 117 条从源码结果重建的 JSONL 与冻结产物字节一致 | `rag.test.ts` |
| 旧 RAG 重放 | 194 条案例两次重建字节一致 | [旧案例审计](phase5a-legacy-cases-audit.json) |
| 零 CJK / 零核心语料 | 通过 | `phase5a-zero-cjk.log`、`phase5a-zero-corpus.log` |
| 许可证审计 | **失败：256 包中 21 项不在严格白名单** | [清单](phase5a-license-inventory.json)、[日志](phase5a-licenses.log) |

Corepack 尝试取得锁定的 pnpm 9.15.5 时遇到网络解析失败，因此实际使用现有 `node_modules/.bin/tsc.cmd`、`eslint.cmd`、`vitest.cmd`、各包工作目录的 `tsup.cmd` 和审计 Node 脚本执行相同全量检查；未声称原始 pnpm 命令执行成功。Node/browser 对比是在无 `process/require/Buffer` 的隔离 VM 中运行 browser-platform IIFE，并提供浏览器标准 TextEncoder/TextDecoder；它不是实际浏览器或 Worker 线程测试。

### 九宗门分布（每种涉害配置）

| 方法 | 数量 |
| --- | ---: |
| 伏吟 | 60 |
| 贼克 | 337 |
| 比用 | 81 |
| 反吟 | 60 |
| 遥克 | 65 |
| 涉害 | 76 |
| 别责 | 9 |
| 昴星 | 16 |
| 八专 | 16 |
| 合计 | **720** |

这是一套互斥的取传方法分类。伏吟/反吟优先保留为顶层方法，底层贼克/比涉的类型另记；衍生课体允许并见。不能将穷举的结构完备性当作对古籍全部异说的证明。

## 明确保留的边界

- 百法 **93、94、95、97、98、99、100** 需要误用对照、问事语境或既往事件等信息，注册为 `context_required`；不伪造这七法的自动命中。其余 93 法为已声明的结构版本，命中表示结构符合，不表示古籍断语成为现实事实。
- 原书 125 个占验标题中，117 条可回放，4 条保留为 [待校勘记录](../packages/rag-cases/data/liuren-collation-pending.json)，另 4 条未取得无歧义自动转录。现代增补的 2 条例盘已排除。117 条的 `printed_plate_only` 状态不等于已完成应验段标注，也不是对历史结果的独立证实。
- 同一 L0 天文模型中，中气切换与太阳过 30° 宫界通常等价；两项策略的 API 路径分开，未人为制造盘面差异。昼夜以真实钟时判断，不随活时/报数/抽签所选时支改昼夜。
- 年命使用显式虚岁，未提供当事人信息时不构造年命。旬空为本旬无遁干的二支；落空/陷空在本实现中同指神临地盘空位，端点及口径已写入 README。
- 旺相采用月支五行口径；未引入另外的“季末十八日土用”换断日程。类神主锚点优先序与候选应期理由均对外可见。应期是有界的日窗候选，不是概率或事件保证。

许可证门禁恢复全绿之前，本报告不作“所有验收条件通过”或“可正式发布”的结论。
