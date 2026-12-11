# Sprint A 验收（destiny-core 独立库）

日期：2026-12-11（Asia/Shanghai）。保留任务开始前已有的太乙等工作区改动；没有提交、发布或修改外部应用。

## 修复与契约

1. Gregorian 日期在 UTC 回读年月日；农历日期按实际月长/闰月往返回读。公开 RangeError 子类提供稳定的日期与坐标错误码；非法时钟也在精度归一化前拒绝。
2. K 线图实体引用与本地动态事件 ID 拆分；traceNodeIds / traceEdgeIds 全部属于输入冻结图，dynamicEventIds / bullishEventIds / bearishEventIds 不作为图边。兼容字段 bullishEdgeIds / bearishEdgeIds 保留为空。L5 可接收 klineSeries 做同图引用校验。
3. buildSynthesisStep 第三参接受 referenceYear / asOfUtcMs / ianaTimeZone；交错窗告警进入图节点、observabilityLimitations 与工作台。指定的 2024-02-05、2023-01-25 均有 DAG 集成断言。
4. 同构捕获使用编码后的仓库相对完整路径，清理旧捕获后核对两端完整清单与唯一性。原有58个套件加新增日期回归共59个，59/59全部捕获。
5. 裸择吉公开 observabilityLimitations，图级择吉复用相同契约，剖腹产医疗优先标识有回归测试。
6. 许可证按7包生产 dependencies + optionalDependencies 闭包与根/工作区 devDependencies 闭包分别校验；两种口径均拒绝Copyleft。开发白名单按任务指定扩展。未安装的平台可选包明确单列，不作已检验声明。
7. 三个体系适配依赖迁为 optional peers 并保留开发依赖。按用户确认，最小安装验收独立子路径；根入口静态汇总体系，使用时需安装三个 peer。合盘读取冻结节点，spy 验证零 natal 适配器调用且输出一致。覆盖率包含全部7包，保留原global阈值并增加太乙90%分支门槛。
8. 迁移文档三处旧依赖名称替换为中性表述；仓库源码、文档及任务文件搜索零命中（排除依赖目录与Git内部）。

## 实跑结果

所有下列命令最终退出码均为0。Corepack使用本机缓存 pnpm 9.15.5，设置 COREPACK_HOME 与 COREPACK_ENABLE_NETWORK=0；无需联网下载。

| 命令 | 实际结果 | 原始日志 |
|---|---|---|
| corepack pnpm run typecheck | 7包严格TypeScript检查全部Done | [typecheck](sprint-a-typecheck.log) |
| corepack pnpm run build | 7包ESM / DTS构建全部成功 | [build](sprint-a-build.log) |
| corepack pnpm run lint | eslint . --max-warnings=0，退出0 | [lint](sprint-a-lint.log) |
| node scripts/audit-lint.mjs | 0 errors, 0 warnings, 0 max-lines escape hatches | [lint audit](sprint-a-lint-audit.log) |
| corepack pnpm run test --coverage | 59 files / 1351 tests passed；lines98.66%，branches91.54% | [coverage](sprint-a-coverage.log) |
| node scripts/check-licenses.mjs | production10包 / development249包，均0违规；7/7工作区 | [licenses](sprint-a-licenses.log) |
| node scripts/check-zero-cjk.mjs | 14 files，0 CJK | [zero CJK](sprint-a-zero-cjk.log) |
| node scripts/check-zero-corpus.mjs | 124 files，zero prose corpus literals | [zero corpus](sprint-a-zero-corpus.log) |
| node scripts/audit-isomorphism.mjs | 59/59 suites，540 graph comparisons，0 mismatches | [isomorphism](sprint-a-isomorphism.log) |
| corepack pnpm exec vitest bench --run packages/destiny-core/tests/phase1-kline.bench.ts | full DAG 1.2262ms；101年K线lite0.8827ms / full0.9815ms（mean） | [bench](sprint-a-bench.log) |
| node scripts/check-kline-traces.mjs | 101 bars；danglingNodes=0；danglingEdges=0；evidenceHits=808；数值相等；L5=PASS | [trace gate](sprint-a-kline-traces.log) |
| 最小生产安装与子路径导入 | frozen/offline安装仅3依赖，三个独立子路径全部PASS | [minimal install](sprint-a-minimal-install.log) |

同构工具运行编译后 Node ESM 与 browser IIFE 的隔离VM，不表示真实浏览器Worker测试。测试文件新增后按实际清单检查，未硬编码58来掩盖漏捕获。

新增 check:kline-traces 命令；gate 接入 audit:lint 的零告警/零逃生舱校验及 K线追踪校验。ESLint分层配置与 TypeScript严格模式未放宽。

## 全7包覆盖率

| 包 | Lines | Branches |
|---|---:|---:|
| canon-en | 99.94% | 98.00% |
| canon-zh | 99.93% | 98.08% |
| destiny-core | 98.36% | 91.52% |
| plugin-liuren | 99.61% | 95.36% |
| plugin-qizheng | 94.97% | 85.85% |
| plugin-taiyi | 99.14% | 93.27% |
| rag-cases | 100.00% | 83.33% |

阈值：全局lines≥90%、branches≥85%；太乙源码聚合branches≥90%。覆盖率计算包含太乙registries，故与text reporter的src目录单行分组值略有不同。
