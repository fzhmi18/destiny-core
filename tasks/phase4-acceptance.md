# Phase 4（核心主线 v1.0）验收报告

日期：2026-12-11，Asia/Shanghai。实施分支：`codex/phase4-v1-audit`。

## 结论

**Phase 4 代码、首批案例产物、迁移规范及审计工具已交付；v1.0“全部硬过关”验收未通过，禁止据此宣布正式发版。**

最终 `node scripts/release-audit.mjs` 返回 **1**，唯一失败的自动化检查是严格许可证门禁：
256 个已安装包中有 **21 个**不是 MIT / ISC / Apache-2.0。未发现 GPL/AGPL/LGPL。
不能将“零 GPL”替代“三种许可证 100%”的要求。主库和 rag-cases 版本字段准备为 `1.0.0`，
但没有合并、打 release tag 或向 npm 发布。

此前的本地提交请求因自动审批审查超时而未执行，代码与审计产物均已保留。
本次依用户明确要求进行 Git 存档；具体提交标识以该分支的 Git 日志为准。

完整机器结果：[release.json](audit/release.json)。

## 交付物

### 1. 公版案例特征库

`packages/rag-cases` 新增 `CanonCaseSeed`、`CanonCaseInput`、`CanonCaseRecord`、
`buildCanonCase` 与 `exportCasesJsonl`。契约包括用户要求的 caseId、system、sourceBook、sourceSection、
input、完整 ruleProfile、RagFeatureSignature、graphHash、classicalOutcomeSummary、modernTags，
另有 schemaVersion 和可审阅 provenance。旧 `RagCanonicalCase` 与 Jaccard API 保持兼容。

| 原典 | 首批数量 | 实际计算与边界 |
|---|---:|---|
| 《滴天髓阐微》 | 4 | 源流/形象示例，原书四柱、藏干、十神、支合冲；不虚构出生日期，不生成缺少时间依据的司令、强弱及起运结论 |
| 《增删卜易》 | 186 | 复用 Phase 3 固定版本 2572918 的印刷盘事实，48 章；直接使用原书月建、日干支和六爻，不构造历史公历时刻 |
| Lilly《Christian Astrology》 | 1 | 1645 年占例，Julian +10 日，明确伦敦近似经纬度与 LMT；现代 Placidus 重建不等同原书 Regiomontanus 宫位 |
| 《沈氏玄空学》 | 3 | 卷三张/杨/孙姓宅墓例；元运与原书山向中心，下卦排盘；无实测角度和现场形势 |
| 合计 | **194** | 是首批示范选择，**不是四部书的全量命例/宅例全集** |

**结果标签完整性：185 条六爻记录为 `printed_plate_only`，未转录应验段；其 summary 明确注明缺少结果标注。**
另 9 条有本批独立撰写的原书报告摘要，仍非独立验证的历史事实。检索/训练应按 transcriptionStatus 过滤，
不能把 194 条都计作已完成应验结果标注的实战样本。如果验收要求首批每条均有原书结果标签，该项仍不满足。

产物与使用：

- [seeds.json](../packages/rag-cases/data/seeds.json)：冻结输入与来源定位。
- [cases.jsonl](../packages/rag-cases/data/cases.jsonl)：194 条 UTF-8 无 BOM 预计算记录。
- [engine-lock.json](../packages/rag-cases/data/engine-lock.json)：版本、规范源码、构建配置、锁文件与编译 JS 哈希。
- [manifest.json](../packages/rag-cases/data/manifest.json)：输入、JSONL SHA-256 及分体系计数。
- [构建脚本](../scripts/build-rag-cases.mjs)：拒绝引擎漂移和未重建的 dist；显式 repin 与常规构建分开。
- [扩展脚手架](../scripts/seed-rag-cases.mjs)、[SQL 导入模板](../packages/rag-cases/data/import.sql)、[说明](../packages/rag-cases/README.md)。

两次独立目录重建均与冻结 JSONL、manifest **字节一致**，见 [cases.json](audit/cases.json)。
新增 194 项逐条重放测试还比对完整冻结记录。固定八维 themeVector 与离散 token 可作混合检索；
它不是文本 embedding，语义向量需由下游按模型/维度/版本独立生成。
本机没有 PostgreSQL/pgvector 服务，SQL 提供可审阅模板，**未声称已执行真实数据库导入**。

### 2. RuleOverlay 私有 SDK

- 严格、无 eval 的递归 AST 校验，版本/schema、系统、主题、动作、有限数值和资源预算检查。
- `parseRuleOverlay / serializeRuleOverlay / hashRuleOverlay` 规范序列化；兼容旧无 schema envelope 的 `1`/`1.0` 数字版本。
- 已存在节点、同一边多次写入、重复 ruleId/overlayId、缺失边、错误 targetGraphHash 均拒绝；原图不被部分修改。
- delta 与 factor 权重动作、私有神煞节点及私有 clauseDefinitions；不提升为 exact，不改核心源码。
- `overlayBindings` 将全部内容哈希、版本与应用前图哈希纳入 graphHash，**未命中也绑定**；保留命中 trace 与 query。
- [SDK 规范](../docs/RULE_OVERLAY.md)、[完整例子](../packages/destiny-core/examples/private-overlay.ts)；例子单独通过 TypeScript consumer 编译检查。

新增反例覆盖无命中版本漂移、释义修改、冲突、错误绑定、非 JSON 对象、循环/深度和非有限值。
覆写边后仍需由调用方执行体系图不变量检查；序列化哈希不是数字签名或租户授权系统。

### 3. DestinyKLine 无损接入规范

[DESTINYKLINE_MIGRATION.md](../docs/DESTINYKLINE_MIGRATION.md) 对照本机真实源码列出具体文件与实际导出。
特别澄清 kline-wealth 是 API 模块与 shared-types，不存在独立同名 workspace 包。
覆盖 101 年/12 月 strict schema、vitality→health 语义映射、原始输入及 profile、证据 sidecar、
Worker 请求/响应和合盘授权、五语种 canon 路由、English zero-CJK、双算/切流/回滚及案例 generation。
日语/韩语由应用词典或显式英文回退承担，不虚称核心已经提供五套完整译本。

本次交付接入规范，未修改 DestinyKLine 仓库；规范中的联调验收必须在实际迁移时执行。

## v1.0 自动化审计

| 检查 | 最终结果 | 证据 |
|---|---|---|
| 7 个包的构建与类型检查 | 全部通过 | [release.json](audit/release.json) 及 `phase4-build-*.log` |
| 全量回归/覆盖率 | **27 文件、848 测试通过**；行 **98.29%**、分支 **91.20%** | [coverage log](phase4-coverage.log) |
| 编译后 Node / 模拟 Worker | 每端 **848 测试通过**；**502 次图哈希比较、0 差异** | [isomorphism.json](audit/isomorphism.json)、两端 `*-tests.json` 及逐文件哈希记录 |
| ESLint 分层门禁 | **0 error、0 warn**；`eslint-disable max-lines` **0 项** | [lint.json](audit/lint.json) |
| 格式 | 通过 | [format log](phase4-format.log) |
| canon-en zero-CJK | 8 文件通过 | [zero-CJK log](phase4-zero-cjk.log) |
| 核心 zero-corpus | 122 文件通过 | [zero-corpus log](phase4-zero-corpus.log) |
| 案例构建/可复现性 | 194 条、两次重建字节相同 | [cases.json](audit/cases.json) |
| 每个主库子路径的体积 | 24 个全部输出 namespace 与选择性导入的 minified/gzip | [尺寸表](../docs/BUNDLE_SIZES.md)、[bundles.json](audit/bundles.json) |
| 严格许可证 | **失败：256 个已安装包中 21 项不在三种白名单内** | [licenses.json](audit/licenses.json) |
| API 与 README | 完整声明参考约 208 KB；根说明及各包 LICENSE/README 已补 | [API](../docs/API.md)、[README](../README.md) |

Worker 使用 browser-platform IIFE 在新 VM worker 全局运行实际核心计算，不提供 process/require/Buffer；
Node 编排器将同一全量测试套件分别绑定到两端 API。原有黄金盘、古籍盘、边界和不变量断言均执行。
502 是捕获到的图返回次数，不是 502 个独立历史名例；不产出图的古例测试通过其本来的事实断言验证。
它满足“模拟 Worker”范围，没有声称真实 Chrome/Edge 或所有 Edge 宿主已经测试。

### Tree-shaking 细节

实际发现并修复纯哈希被共享历法 chunk 拖入依赖的问题；增加独立 internal hash/overlay/serializer 构建块，
不新增公开导入子路径。SHA-256 选择性导入由约 225 KB 降为 **2,028 B minified / 约 1.17 KB gzip**，
无第三方运行时依赖。`applyRuleOverlay` 选择性导入只保留 Zod，不再带历法/其他体系库。
其他系统入口的依赖和全部大小逐行保存在 bundles.json。

审计对 24 个入口各测整 namespace 与一个有代表性的具名导出，执行纯哈希无第三方、overlay 只依赖 Zod、
基础入口不带紫微/占星宫位/玄空库的断言。它没有穷举每一个导出组合；不能将该通过结果扩大为“任意导入绝无额外字节”。
如验收将“零多余耦合”定义为每个具名 API 都必须独立最小化，仍需扩展逐 API 体积预算，而不是本报告给出无依据的绝对保证。
esbuild 因 sideEffects=false 忽略 bare import 的提示已保存在 bundles.json，不属于 ESLint warning。

### 许可证不合格项

| 许可证 | 已锁定的不符合项 |
|---|---|
| BSD-2-Clause | espree@10.4.0、uri-js@4.4.1、eslint-scope@8.4.0、esrecurse@4.3.0、estraverse@5.3.0、esutils@2.0.3 |
| BSD-3-Clause | istanbul-lib-coverage@3.2.2、istanbul-lib-report@3.0.1、istanbul-lib-source-maps@5.0.6、istanbul-reports@3.2.0、esquery@1.7.0、source-map-js@1.3.0、source-map@0.7.6 |
| BlueOak-1.0.0 | @isaacs/nonrecursive-glob-match@1.1.0、minimatch@11.0.12、minimatch@10.2.6、jackspeak@3.4.3、minipass@7.1.3、package-json-from-dist@1.0.1、path-scurry@1.11.1 |
| Python-2.0 | argparse@2.0.1 |

原脚本允许上述许可，现已收紧；AND 要求每项满足，OR 可选择合格许可，出现 GPL 系列则直接拒绝。
没有改写上游许可证、删除审计对象或把开发依赖排除来制造通过结果。
清单覆盖已安装生产、开发与 workspace 包；未安装的其他平台可选二进制没有被冒称已审定，
因此也不能声称整个跨平台 lockfile 都已完成许可证认证。

保留当前标准 ESLint/覆盖率工具链与“开发依赖也只能三种许可证”之间存在实际冲突。
解除该发布阻断需要另行确定合格替代工具链，或由需求方明确调整许可证验收政策；本次没有代替用户降低标准。

## 复现、审查与剩余条件

```sh
node scripts/release-audit.mjs
# 预期：许可证检查失败，继续执行其他审计，最终返回 1。
```

运行器仅调用已安装的工具，保留所有检查状态，不通过网络升级依赖；原 `pnpm run gate` 的许可证检查也会失败。
任何后续核心改动必须重建、显式审核并更新案例引擎 pin，然后重新产出 JSONL；不能只改版本号。
代码审查重点已检查：legacy overlay 兼容、无命中身份绑定、不可覆盖核心节点、版本化私有释义、
原书输入缺失值不伪造、实际应用路径与未支持流派不静默替换。决策见 [ADR-0001](../docs/decisions/0001-phase4-evidence-and-release.md)。

后续完整验收至少需要：解决上述严格许可证阻断；如果要求每例结果标签则补完 185 条六爻应验段；
如果要求逐 API 的绝对最小化则扩展体积审计；在部署目标上验证 SQL 导入和实际 DestinyKLine 迁移。
Phase 3 已记录的复杂规则和原典待校勘项继续可见，不由新增测试覆盖率或版本号自动补齐。

原典定位与技术依据：[滴天髓转录](https://www.001h.cn/dianji/滴天髓阐微/第1段/)、
[增删固定版本](https://zh.wikisource.org/w/index.php?oldid=2572918&title=增刪卜易)、
[Lilly 原书页码与占例](https://theemeraldtablet.com/books/lilly-christian-astrology-1647/book-2-chapter-43/)、
[沈氏卷三](https://www.diancangwang.cn/xuanxuewushu/f6f37803664b/d606b59a5a25.html)、
[pgvector 官方说明](https://github.com/pgvector/pgvector)、[esbuild tree-shaking](https://esbuild.github.io/api/#tree-shaking)。
