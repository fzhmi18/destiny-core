# Phase 5B 实施与验收报告

日期：2026-12-11（Asia/Shanghai）。插件：`@destiny-core/plugin-qizheng@0.2.0`。

## 验收结论

**按本次对话补充确认的“确定性基础先落地、未核准数据显式待校勘”口径，已交付真实 QZ1～QZ4 插件和可验证的基础计算链。7 包 typecheck、build、全量 lint、1,177 项测试通过。许可证门禁仍失败。不能据此宣称原始“大师级完整标准库”清单全部实现或所有门禁全绿。**

宿度精表、紫气标准锚点、洞微起限折年与竹罗异说按用户明确允许的口径保留 `pending_collation`。此外，完整星格成败条件、尊贵状态标准表、小限、同络、驾后全部版本及古籍落宫落宿解释仍未全部校勘；这些也公开列入下方清单，没有用近似值或同名局部条件冒充完整实现。

没有安装新依赖、放宽 ESLint/许可证白名单、合并、发布 npm 或创建正式 release tag。

## 交付内容

| 项目 | 已交付能力及边界 |
| --- | --- |
| 插件挂载 | `qizhengPlugin` 实际执行 QZ1～QZ4；旧 `qizhengPluginStub` 为真实插件别名，删除占位 token；严格 Zod 输入与流派配置 |
| L0 共享星历 | 新增 `computeGeocentricEclipticCoordinates/Position`，西占适配器复用同一入口；七政采用 Astronomy Engine apparent geocentric ecliptic-of-date，不依赖西占流派或 Caelus 运行算法 |
| 罗计/月孛 | 以引擎月球状态向量、地月 GM 推导瞬时密切轨道交点/远地点；真平策略独立。平交点/平远地点采用明示的世俗平均多项式，以引擎 TT/章动转换；不虚构 Astronomy Engine 的 mean-node API |
| 紫气 | 自定义 `{ anchorUtcIso, anchorLongitudeDeg, periodDays, source, calibrationStatus }` 与正负时间线性推步；标准锚点缺失时输出 null，不输出伪造的 0° |
| 二十八宿 | 严格 28 宿、整数角秒边界、半开区间、唯一一圈恰好 360°；支持显式 JSON 表与 J2000 距星方向投影框架；无内置伪标准数值表 |
| QZ1 | 十一曜槽位、宫位/可用宿度与 DMS、五态数值旗标、L0 高度阈值昼夜、命身宫与十二人事宫、宫主/可用度主、十干化曜和已转录的科名/科甲/文昌/魁星/贵人/禄勋/岁驾/剑锋/天雄/地雌/飞廉/的杀等表 |
| QZ2 | 宫主及可用度主的有向恩用仇难矩阵，允许用/难重叠；同宫、同度候选、对冲、三方；入垣与升殿结构；六态可配置尊贵执行器；余曜遇主结构；9 个具名星格登记，其中 4 个仅有局部结构候选，5 个完整条件待校勘返回 null |
| QZ3 静态 | 六维结构化因素：性格、事业、财田、婚恋子女、体质、福迁；展示宫主、度主、宫内星与关系证据；医疗免责声明与限制码随图输出 |
| QZ3 行限 | 洞微基础年数歌诀默认登记，总和 100.5 年；显式起限年龄或可配线性折年模型，限龄守恒、逐年位置、过宫/过宿 UTC 与公历年份；三起点/三速率自定义三路径执行器。两类引擎不冒充已经校准的完整传统规则 |
| QZ3 流年 | 立春年度边界、太岁、十干化曜、十一曜快照、逐日括区间/二分触命度及合限/冲限；候选时刻成为独立事件节点与标准关系边；时间容差和漏检擦边事件边界公开，小限待校勘 |
| QZ4 | 双盘宫主/度主双向关系及星曜黄经互动、实际 DAG GraphDiff、EvidencePacker 依赖闭包、RAG 签名、AI claim verifier 与 L5 完整重放 |
| L3 | 复用统一主题/facet/时间交集协议；提供七政结构证据及合并辅助函数，可与八字、紫微、西占比较；不自动把星曜出现转换成吉凶极性，需明确提供裁定后的证据 |
| 双语 canon | 中英文各 552 个对应键：100 化曜、132 落宫索引、308 落宿索引、9 星格、3 边界/关系。落宫落宿具体古籍断语明确待校勘，不能当作完成了 440 条解释正文 |
| RAG 公版例 | 唐玄宗示范盘的 4 条原书宿/宫观察片段；保留出处与事实哈希、待校勘状态，不补造公历生日或历史应验，不混入旧 194 例集 |

完整接口、公式与迁移说明见 [README](../packages/plugin-qizheng/README.md)，来源与版本边界见 [SOURCES](../packages/plugin-qizheng/SOURCES.md)，设计决策见 [ADR](../docs/decisions/0002-qizheng-explicit-calibration.md)。

## 验证证据

| 检查 | 实测结果 | 证据 |
| --- | --- | --- |
| workspace typecheck | 7/7 通过 | `phase5b-typecheck-*.log` |
| workspace build | core + 6 包，ESM/DTS 全部通过 | `phase5b-build-*.log` |
| 全量 ESLint | 0 errors / 0 warnings；无 disable、无门禁放宽 | [日志](phase5b-lint.log) |
| 全量 Prettier | 通过 | [日志](phase5b-format-check.log) |
| 全量测试 | 44 文件，1,177 测试通过 | [日志](phase5b-test.log) |
| 七政独立参考 | 80 时刻 × 7 星 = 560 黄经断言，60 角秒容差，全部通过 | `plugin-qizheng/tests/golden.test.ts`；冻结源 `destiny-core/tests/fixtures/astrology-80.json` |
| 插件专项 | 10 文件，187 测试；包含上述 80 时刻 | `plugin-qizheng/tests/`，纳入全量日志 |
| 天文/宿界 | 罗计严格对冲；月球穿黄道时与密切交点一致；紫气锚点/四分周/整周/负时间；28 宿左闭右开；跨 0°、重复/多圈表拒绝 | `astronomy.test.ts`、`chart.test.ts`、`profile.test.ts` |
| 行限与边界 | 原歌诀独立断言、总限龄守恒、13 岁交限、半开区间、显式折年/三路径、未知时辰拒绝、双重校时拒绝、极昼夜高度一致 | `limits.test.ts`、`boundaries.test.ts` |
| 证据与 L5 | 真 claim 通过、假 claim/夸大置信度失败；篡改 QZ1/QZ2/QZ3/太阳独立节点/关系边均失败；图重放确定 | `integration.test.ts` |
| L3 | 同主题同 facet 的共振/张力，真实时间交集；不相交证据不制造共振 | `integration.test.ts` |
| Node/browser 同构 | 6/6 lite/full × 真/平/自定义历元配置，图和核验报告字节一致 | [审计](phase5b-isomorphism.json)，[脚本](../scripts/audit-qizheng.mjs) |
| 旧 RAG 重建 | 194 行仍与 HEAD 冻结案例字节一致；仅刷新 core 源码/编译指纹及 manifest | [哈希审计](phase5b-legacy-cases-audit.json)、[重建](phase5b-legacy-rag-build.log) |
| 零 CJK / 零核心语料 | 均通过 | `phase5b-zero-cjk.log`、`phase5b-zero-corpus.log` |
| 许可证 | 256 包，21 项违反现有 MIT/ISC/Apache-2.0 白名单；失败 | [清单](phase5b-license-inventory.json)、[日志](phase5b-licenses.log) |

实际运行现有 `node_modules/.bin/tsc.cmd`、`eslint.cmd`、`vitest.cmd`、各包 `tsup.cmd` 与 Node 审计脚本，不把这些结果冒充为 `corepack pnpm` 命令成功。每个包保留独立检查日志。许可证失败与 Phase 5A 相同类型，包含 BSD/BlueOak 开发依赖；未通过修改策略来取得绿灯。

浏览器同构检查使用 browser-platform bundle 在没有 `process/require/Buffer` 的隔离 VM 中运行，提供标准 TextEncoder/TextDecoder；它不是实际浏览器或真实 Worker 线程测试。

80 例参考值复用既有独立 Caelus MIT 数据，未由本次实现生成期望值。它们是天文回归，**不是 80 例已经校勘的《果老星宗》或《星学大成》完整古命盘**。DMS 为表达精度，1 秒求根容差为时间数值收敛精度，均不代表天文模型达到 1 角秒物理准确度。

## pending_collation 完整清单

1. **宿度标准数据**：清《钦定仪象考成》具体版本/历元/距星/坐标口径的边界 DMS；古宿度及历史周天度尺度；现代 J2000 距星身份、自行与恒星黄道原点。三个模式的 Registry 架构已在，默认表为 null；固定自定义 offset/table 不自动成为跨历元实测恒星模型。
2. **紫气标准锚点**：28 年周期的权威锚点、UTC 换算、10227/10228 日异说。自定义接口可执行，默认标准黄经不可用。
3. **命度与行限**：命宫分钟/刻数插值、洞微入度折年细则、虚岁与公历交限换算、竹罗传统三限分配/速率变化和小限规则。当前命度保留太阳宫内度数与 L0 时支；不冒充真实地平上升点。配置引擎日期使用明确的 elapsed-yearDays 口径。
4. **完整尊贵表与同络**：入庙精确度段、旺喜乐陷全表、同络定义及容差。已实现入垣、升殿结构及六态自定义执行器；缺失的标准断法不是 false，而是 unknown/null。
5. **余奴犯主**：四组相遇结构已实现，传统失衡阈值与最终成败仍待校勘；不把同宫自动断为犯主。
6. **完整星格条件**：文武两全、水木清奇、禄马同乡、金鬼夹日、伤官犯主的完整谓词缺失；君臣庆会、金水相涵、日月夹命、火罗夹命仅执行标明的结构候选，尚未覆盖全部季节、主用、救应和成败条件。
7. **神煞版本与释义**：已转录明文可核查的干支表；驾后全歌及异文仍待校勘。在线公版转录本不等于完成影印原版逐字校核。
8. **解释与案例**：132 落宫和 308 落宿的具体断语为待校勘索引；一则 RAG 片段不是完整原局，缺乏 80 例独立校勘的古盘与应验事实。L3 自动传统吉凶极性裁定未虚构。

上述边界已在 profile、Registry、pattern audit、QZ4 待校勘清单、观测限制码和文档中可见。默认缺宿表/历元时存在 **10 个可计算黄经 + 紫气 null**；只有显式补充有效数据后才对十一曜全部执行 `[0,360)` 和宿度计算。不得将默认部分盘称为完整标准十一曜精密盘。

## 后续验收条件

导入具有版本、出处和校勘责任记录的表后，应增加独立期望值与原典正反例，重新执行同一门禁。未完成上列完整规则与校勘、且许可证门禁仍失败之前，本报告只确认已实现基础链的验证结果，不作“大师级全功能完成”或“正式发布可用”的结论。
