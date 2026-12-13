v1.0 冻结前最终定向加固验收（2026-12-13）

本轮 P1-1–P1-4、P2-1–P2-3 已完成，指定终验全部通过，可进入本轮 PRODUCTION GOLD 冻结评审。未执行发布或 Git 提交；保留任务开始时已有修改。该结论针对本轮定向审计与实际运行的门禁，并非对所有未知输入的无缺陷证明。

EoT 保持真太阳时减平太阳时定义。新增 2024-02-11 [-900,-800] 秒、2024-11-03 [940,1020] 秒锚点；中央经线 03:02 距换时辰边界两分钟，符号翻转使时柱地支变化。M1 两条新用例精准失败。阴遁新增夏至上元、白露下元、寒露上元的丙寅、丁卯、庚午、辛未时全九宫地盘/值使门/八神断言，M6 四条新用例精准失败。

补齐三条双语溯源词条并接入 gate 和 audit:release。check-clause-links 同时静态扫描引用与动态执行 12 引擎；“孤儿”指缺少另一语言对应条目，不能把有限运行样本未发射的合法词条当作死条目。动态分支覆盖仍受样本范围约束。

裸引擎限制项统一结构化 readonly ObservabilityLimitation[]，包括太乙其余公开裸函数。DestinyValidationError 继承 RangeError，导出稳定 DestinyErrorCode/DESTINY_ERROR_CODES，迁移显式裸 RangeError，并保留日期/坐标/二次校时专用类。生产源 AST 检查 as any、非空断言、静默 catch、裸 new RangeError 均为 0，详见 ../tasks/final-source-contract.json。

Overlay 穿透四投影器：消费有效边状态，按首个绑定的主题基线计算有界权重偏移；B6 锚点与忌神限制保留，命名/择吉的元素映射明确作为启发式。无操作及抵消 Overlay 的结果与无 Overlay 结果严格相等；OHLC/clamp 与择吉账本守恒测试通过。

自然语言支持中文逗号/分号及有限明确否定，保护 DSL；假设句保持整体拒绝，缺失证据不能证明否定。新增 26 条攻防测试。回归攻击集未出现放行；有限测试不能证明任意自然语言输入的普遍 0% 漏杀。生产推荐 StructuredAiClaim[] 或 Fact DSL，见 AI_CLAIMS.md。

canon-en 的 308 星宿 + 132 宫位解释均唯一，按星体角色、星宿曜性/方位及宫位职责区分，标注原创结构说明与完整溯源，不虚称已核验的古籍断语。

命令实跑记录（下表均为最后一次成功运行；Corepack 使用已有离线缓存，不更改 pnpm 版本）：

| 命令 | 退出码 | 关键结果 |
|---|---:|---|
| `corepack pnpm run typecheck` | 0 | 全部 7 包严格检查通过 |
| `corepack pnpm run build` | 0 | 全部 7 包 ESM 与 DTS 构建通过 |
| `corepack pnpm run lint` | 0 | 0 error / 0 warn |
| `node scripts/audit-lint.mjs` | 0 | 0 error / 0 warn / 0 max-lines 逃生舱 |
| `corepack pnpm run test:coverage --maxWorkers=2` | 0 | 76 文件 / 1706 测试通过；原有覆盖率门槛保持 |
| `node scripts/check-licenses.mjs` | 0 | 7/7 工作区；生产闭包 10 包，违规 0 |
| `node scripts/check-zero-cjk.mjs` | 0 | canon-en 19 文件，CJK 0 |
| `node scripts/check-zero-corpus.mjs` | 0 | core 138 文件，大文本语料 0 |
| `node scripts/check-clause-links.mjs` | 0 | 12/12 引擎；491 发射键；死链 0；双语孤儿 0；1619/1619 键对称 |
| `node scripts/audit-cases.mjs` | 0 | 194 条案例，两次重建与冻结文件逐字节一致 |
| `node scripts/audit-isomorphism.mjs` | 0 | Node 与模拟 Worker 各 1706 测试；556 图哈希比较，0 差异 |
| `node scripts/check-timezones.mjs` | 0 | UTC / America/New_York / Pacific/Honolulu / Asia/Shanghai 四者完整快照一致 |
| `node scripts/check-freeze-mutations.mjs` | 0 | 510 干净基线通过；8/8 大类、10/10 子项击杀；全部 SHA 精确恢复 |

覆盖率按各包原始 covered/total 加权汇总（百分比四舍五入）：

| 包 | 行 % | 分支 % | 函数 % |
|---|---:|---:|---:|
| destiny-core | 97.72 | 91.87 | 98.92 |
| canon-zh | 99.31 | 89.39 | 100.00 |
| canon-en | 99.56 | 89.87 | 100.00 |
| plugin-liuren | 99.15 | 95.02 | 100.00 |
| plugin-qizheng | 94.61 | 81.15 | 95.71 |
| plugin-taiyi | 98.78 | 93.35 | 98.78 |
| rag-cases | 97.59 | 83.33 | 100.00 |
| total | 98.14 | 91.22 | 98.80 |


变异脚本先验证 510 条干净基线，然后全局串行执行单点变异；只认实际 AssertionError，排除加载失败。每个子项 finally 恢复原始字节，并核对 SHA-256。每个变异测试进程均退出 1，汇总脚本退出 0：

| 子项 | 失败断言数 | 原始字节恢复 |
|---|---:|---|
| M1 | 2 | 是 |
| M2 | 2 | 是 |
| M3 | 1 | 是 |
| M4 | 1 | 是 |
| M5 | 65 | 是 |
| M6 | 4 | 是 |
| M7 | 28 | 是 |
| M8a | 8 | 是 |
| M8b | 2 | 是 |
| M8c | 2 | 是 |


详细逐用例与 SHA 凭据：../tasks/freeze-mutations/summary.json 以及同目录各子项 JSON/log。初始 M7 的非黄金测试选择未击杀，最终脚本已纳入 fengshui-golden-classical 和 fengshui-sprint-b，28 条断言击杀。

结构化限制项改变了风水案例图哈希，冻结案例仅 3 条风水记录 graphHash 更新，案例事实未改；已显式刷新 engine-lock/manifest 并完成确定性重建。跨端基线见 ../tasks/node-baselines.json，包含 5 个单人图谱与 1 个三系统合盘 DTO。四时区完整快照 SHA-256：b5faedafee83633229af08d3346c94f0824d4313b53470420c1809e54481e710。

Node/Worker 审计使用浏览器平台 bundle 加无 Node 全局的异步 VM 沙箱；不声称执行了真实浏览器或真实 Worker 线程。已适配任务开始时已有的顶层 await 可选宿主依赖加载。结果详见 ../tasks/audit/isomorphism.json。

首次高并发覆盖率运行出现两个 5 秒超时和三个旧风水哈希失败；在核查差异、刷新正确基线后以两个 worker 重跑通过，未放宽断言、超时或覆盖率阈值。所有实际最终运行的退出码和关键结果已在上表列出。
