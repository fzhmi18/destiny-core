# Phase 5C 与十二体系最终发版验收报告

日期：2026-12-11（Asia/Shanghai）。太乙包版本：`@destiny-core/plugin-taiyi@0.2.0`。

## 验收结论

**太乙真实四节点基础链已交付。7 包 typecheck/build、全仓 ESLint 和 1,299 项测试通过；原始“大师级全功能、十二体系 100% 完整、100% MIT/ISC/Apache-2.0”终极发版条件尚未满足，发版状态为 BLOCKED。**

本次没有安装依赖、放宽分层门禁或许可证白名单，没有合并、发布 npm 或打正式 release tag。
新增实现独立撰写，没有读取或移植第三方太乙程序。已安装 256 包的许可证声明中没有
GPL/AGPL/LGPL 条目；严格三许可证白名单仍有 21 项不合格，不能将这两项结论混为一谈。

## 本次交付

| 清单 | 实际能力与边界 |
| --- | --- |
| 插件 | `taiyiPlugin` 经 `MetaphysicsSystemPlugin` 执行 TY1–TY4；旧 stub 名称为真实别名，删除占位 token；严格 Zod profile/input；ESM/DTS、`sideEffects: false` |
| 流派与积数 | 请求的三个 epoch 名称、五模式、中五政策、精确二至遁法；另显式提供年界、每日偏移、算路方向、长短阈值与金镜原文历元选择；积年/月/日/时与选用算式全部公开 |
| 历元差异 | 请求的金镜 10153917 偏移保留为有标签的 variant；`siku_724_anchor` 使用原文 CE724=1937281 推导的 1936557；不冒充二者是不同 72 局序列 |
| TY1 空间 | 复用 L1 十六坐标，保留原标签并另列太乙校对标签；八正宫、八间神及太乙专用九宫编号；示意角度与真实地理方位分开；太乙、文昌、始击、计神、合神、定目 |
| TY1 辅星/门 | 金镜卷五独立历元的君、臣、民三基和四神、天乙、地乙、直符七项；飞符 null；岁计直门及太乙八门；时计直门绝对锚点和三算将门盘待校勘 |
| TY2 | 主/客/定三算逐站明账，正宫/间神/原位同宫起算，顺行默认和阴遁逆算变体；六将落宫及十余/九余/三因取模；数类、三才缺项、显式长短阈值。完整宫位阴阳配算未全部实现 |
| TY3 几何 | 28 个声明式 AST 谓词，Registry 与 Evaluator 分离；掩、击、内外辰/宫迫、四组将佐关、全囚、客目/将格、文昌对、四郭固；客目掩主目标为结构候选。完整关法、提挟、四郭杜及战略状态机未齐 |
| TY3 战略 | 主客角色、三算数差、内压/僵局/守待等复核信号；`classicalWinner` 与缺规则的有利方位为 null；信号为现代结构启发，不是胜率或实证预测 |
| 人道命法 | 已实现天地盘、命身支位、十二人事宫、阳九名义年龄行限，复核原书辰年巳月辛未日寅时阴男例；原典为十二人事宫承载十六神。命法祖数、完整神位与百六未齐，不用岁计替代命盘 |
| TY4 | 积算式、三算明账、几何触发证据、原表异议、待校勘项、下一精确二至；实际双 DAG GraphDiff、EvidencePacker 依赖闭包、RagFeatureSignature、AI claims verifier 与 L5 四节点重放 |
| 双语 canon | 中英各 43 个对应键，覆盖三算、数类、掩迫关囚击格对固杜挟、十六神、八将及命法边界；待校勘键明确标记，未编造完整断语 |
| 公版 RAG | 独立新增 97 条印本文字数值事实索引：金镜阳 72 + 阴 24 + 统宗君基 1；带出处、事实哈希、异议，未虚构历史 UTC 与应验。旧 194 条未混入新格式 |

完整配置、迁移与语义边界见 [插件 README](../packages/plugin-taiyi/README.md)，
逐项来源和四条异议见 [SOURCES](../packages/plugin-taiyi/SOURCES.md)，
设计决定见 [ADR 0003](../docs/decisions/0003-taiyi-source-disagreements.md)。

## 黄金集与不变量证据

96 个独立转录局例中，**92 例所有记录的位置与主客算直接匹配，4 例固定保留算数异议**：
阳 39 主算原表 25/逐宫 35、阳 50 主算 6/16、阴 11 客算 36/26、阴 15 客算 29/25。
异议测试同时断言原表值和算式结果；没有删行、skip、修改原值或添加局号特判。
这四例不计入“完全匹配的经典局例”数量，也不称为 96 例完整大师盘或历史应验验证。

其他验证包括：阴阳各 72 局遍历、每宫九次驻留、三算账数守恒、六将取模恒等式，
冬夏至前/正点/后一秒、未知时辰、严格流派输入、中央五宫返回不可算、原位起数、
日/时 L0 干支同余、命身宫原例、几何正反例、缺坐标不命中、真/假/夸大置信度声明，
以及四节点逐一篡改、lite 引用裁剪和未知时辰缺 hour 节点的失败回归。

## 最终工程门禁

| 门禁 | 实测结果 | 证据 |
| --- | --- | --- |
| Typecheck | 7/7 包通过 | `phase5c-typecheck-*.log` |
| Build | 主库 + canon 双语 + 三插件 + rag-cases，ESM/DTS 全部通过 | `phase5c-build-*.log` |
| 全量 test | 52 文件、1,299 项全部通过；新增太乙 8 文件、122 项 | [全量日志](phase5c-test.log) |
| ESLint 精炼分层 | 0 errors、0 warnings、0 max-lines 逃生舱；无新增 disable 或配置放宽 | [审计](phase5c-lint-audit.log)、[明细](audit/lint.json) |
| Prettier / diff | 全仓格式检查与 `git diff --check` 通过 | [格式日志](phase5c-format-check.log) |
| Zero CJK / core corpus | 通过；英文 14 文件、主库 123 文件 | `phase5c-zero-*.log` |
| 太乙 Node/浏览器平台同构 | lite/full × 五模式与两种额外 epoch 配置，14/14 图及核验字节一致 | [报告](phase5c-isomorphism-bundles.json) |
| 主库 Tree-shaking | 24 子路径、0 selective coupling violations | [日志](phase5c-core-bundles.log)、[尺寸](../docs/BUNDLE_SIZES.md) |
| 旧案例 | 194 行重建前后 SHA-256 完全一致；双重重建与 manifest 一致。只刷新因限制码类型变更产生的源指纹，编译 JS 指纹不变 | [哈希](phase5c-legacy-cases-audit.json)、[重建](phase5c-legacy-rag-reproducibility.log) |
| 许可证 | **失败**：256 包中 21 项不满足既有三许可证白名单；声明中 GPL/AGPL/LGPL 为 0 | [完整清单](phase5c-license-inventory.json)、[日志](phase5c-licenses.log) |

实际使用已安装的 `tsc.cmd`、`tsup.cmd`、`vitest.cmd`、`eslint.cmd` 与 Node 审计脚本，
没有将这些结果记为未执行的 `corepack pnpm` 成功。日志保留每包记录。
浏览器平台同构采用隔离 VM 中的 browser bundle，不提供 process/require/Buffer，
不是实际浏览器/真实 Worker。L0 秒级事件比较是数值边界一致性，不等于古代历法或模型
物理准确度达到一秒。ESLint 无 warning；esbuild 日志仍保留既有 `sideEffects:false`
忽略裸导入提示，该提示未算入 ESLint 的 warning 数。

三插件 browser/es2022、ESM、minify、完整打包依赖、gzip level 9：

| 包 | 全导出 bytes / gzip | 仅真实 plugin 导出 bytes / gzip |
| --- | --- | --- |
| 六壬 | 437874 / 142828 | 399767 / 130384 |
| 七政 | 444264 / 145564 | 375757 / 123234 |
| 太乙 | 421517 / 138321 | 340733 / 109919 |

这些是带依赖的浏览器应用探针，不是 npm 包下载大小。完整第三方输入与全部探针在同构/体积 JSON 中。

## 十二体系矩阵

| 体系 | 模块 | 本次确认范围 |
| --- | --- | --- |
| 八字 | 主库 bazi | 既有功能全量回归；专业完整边界沿用 Phase 3/4 |
| 紫微斗数 | 主库 ziwei | 同上 |
| 西方占星 | 主库 astrology | 同上 |
| 六爻 | 主库 liuyao | 同上 |
| 奇门遁甲 | 主库 qimen | 同上 |
| 梅花易数 | 主库 meihua | 同上 |
| 卡牌 | 主库 cards | 同上 |
| 通书择日 | 主库 almanac | 同上 |
| 风水 | 主库 fengshui | 同上 |
| 大六壬 | plugin-liuren | 真实 LR1–LR4；既有功能回归通过，剩余依赖上下文的毕法仍按 Phase 5A 标记 |
| 七政四余 | plugin-qizheng | 真实 QZ1–QZ4；回归通过，宿度/紫气/完整星格等边界沿用已验收 Phase 5B |
| 太乙神数 | plugin-taiyi | 真实 TY1–TY4；本报告所列基础计算与部分命法，完整规则仍未全部交付 |

## 发版阻断项

1. 太乙飞符、小时直门锚点及主客定将门盘、完整宫位阴阳配算、完整关法、提挟、四郭杜、季节救应胜负、完整战略状态机、命法祖数/神位/百六与古代连续日积年锚点待校勘。
2. 四处印本转录表与逐宫算法的差异尚未完成影印本校勘；92 条直接匹配不能替代这些差异的裁定。
3. 21 个既有工具链/依赖许可证条目不满足 MIT/ISC/Apache-2.0 白名单，含 BSD、BlueOak、Python-2.0；没有通过改白名单取得绿灯。
4. 其他十一体系原有的完整流派/原典边界仍须按既有报告处理；本次测试通过仅证明已有实现未回归，不能重新签发十二体系 100% 大师完整性证书。

后续须补齐上述有来源的规则、独立期望值和许可证整改，再复跑同一门禁。
本报告可验收可执行基础增量，不能作为原始全部清单已完成或终极正式发版通过的证明。
