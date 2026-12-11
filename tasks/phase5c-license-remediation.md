# Phase 5C 严格许可证整改记录

日期：2026-12-11（Asia/Shanghai）。本轮完成路径调查，**实际替换 0/21**。
白名单仍为 MIT / ISC / Apache-2.0；扫描全部已安装生产、开发和工作区包。

全部 21 项都有从根依赖出发的真实解析路径，不是仅存于虚拟仓的孤立缓存。
不能通过改包声明、隐藏开发依赖或删除缓存完成整改。

| 包 | 实际声明 | 最短实际路径 | 状态 |
| --- | --- | --- | --- |
| espree@10.4.0 | BSD-2-Clause | destiny-core-monorepo → eslint@9.39.5 → espree@10.4.0 | 未整改 |
| @isaacs/nonrecursive-glob-match@1.1.0 | BlueOak-1.0.0 | destiny-core-monorepo → typescript-eslint@8.75.0 → @typescript-eslint/typescript-estree@8.75.0 → minimatch@11.0.12 → @isaacs/nonrecursive-glob-match@1.1.0 | 未整改 |
| minimatch@11.0.12 | BlueOak-1.0.0 | destiny-core-monorepo → typescript-eslint@8.75.0 → @typescript-eslint/typescript-estree@8.75.0 → minimatch@11.0.12 | 未整改 |
| istanbul-lib-coverage@3.2.2 | BSD-3-Clause | destiny-core-monorepo → @vitest/coverage-v8@3.2.7 → istanbul-lib-coverage@3.2.2 | 未整改 |
| istanbul-lib-report@3.0.1 | BSD-3-Clause | destiny-core-monorepo → @vitest/coverage-v8@3.2.7 → istanbul-lib-report@3.0.1 | 未整改 |
| istanbul-lib-source-maps@5.0.6 | BSD-3-Clause | destiny-core-monorepo → @vitest/coverage-v8@3.2.7 → istanbul-lib-source-maps@5.0.6 | 未整改 |
| istanbul-reports@3.2.0 | BSD-3-Clause | destiny-core-monorepo → @vitest/coverage-v8@3.2.7 → istanbul-reports@3.2.0 | 未整改 |
| uri-js@4.4.1 | BSD-2-Clause | destiny-core-monorepo → eslint@9.39.5 → ajv@6.15.0 → uri-js@4.4.1 | 未整改 |
| argparse@2.0.1 | Python-2.0 | destiny-core-monorepo → eslint@9.39.5 → @eslint/eslintrc@3.3.7 → js-yaml@4.3.3 → argparse@2.0.1 | 未整改 |
| eslint-scope@8.4.0 | BSD-2-Clause | destiny-core-monorepo → eslint@9.39.5 → eslint-scope@8.4.0 | 未整改 |
| esrecurse@4.3.0 | BSD-2-Clause | destiny-core-monorepo → eslint@9.39.5 → eslint-scope@8.4.0 → esrecurse@4.3.0 | 未整改 |
| estraverse@5.3.0 | BSD-2-Clause | destiny-core-monorepo → eslint@9.39.5 → eslint-scope@8.4.0 → estraverse@5.3.0 | 未整改 |
| esquery@1.7.0 | BSD-3-Clause | destiny-core-monorepo → eslint@9.39.5 → esquery@1.7.0 | 未整改 |
| esutils@2.0.3 | BSD-2-Clause | destiny-core-monorepo → eslint@9.39.5 → esutils@2.0.3 | 未整改 |
| jackspeak@3.4.3 | BlueOak-1.0.0 | destiny-core-monorepo → @vitest/coverage-v8@3.2.7 → test-exclude@7.0.2 → glob@10.5.0 → jackspeak@3.4.3 | 未整改 |
| minipass@7.1.3 | BlueOak-1.0.0 | destiny-core-monorepo → @vitest/coverage-v8@3.2.7 → test-exclude@7.0.2 → glob@10.5.0 → minipass@7.1.3 | 未整改 |
| package-json-from-dist@1.0.1 | BlueOak-1.0.0 | destiny-core-monorepo → @vitest/coverage-v8@3.2.7 → test-exclude@7.0.2 → glob@10.5.0 → package-json-from-dist@1.0.1 | 未整改 |
| path-scurry@1.11.1 | BlueOak-1.0.0 | destiny-core-monorepo → @vitest/coverage-v8@3.2.7 → test-exclude@7.0.2 → glob@10.5.0 → path-scurry@1.11.1 | 未整改 |
| source-map-js@1.3.0 | BSD-3-Clause | destiny-core-monorepo → @vitest/coverage-v8@3.2.7 → magicast@0.3.5 → source-map-js@1.3.0 | 未整改 |
| minimatch@10.2.6 | BlueOak-1.0.0 | destiny-core-monorepo → @vitest/coverage-v8@3.2.7 → test-exclude@7.0.2 → minimatch@10.2.6 | 未整改 |
| source-map@0.7.6 | BSD-3-Clause | destiny-core-monorepo → tsup@8.5.1 → source-map@0.7.6 | 未整改 |

## 替换所需验证

- ESLint 核心依赖：必须提供解析、作用域、选择器、AST 遍历的兼容实现；既有精炼档分层规则、TypeScript 语义检查和逃生舱审计均须原样保留。当前没有完成这些替代实现。
- TypeScript-ESLint 的匹配/遍历子链：应采用上游真实 MIT 兼容版本或独立替代，验证配置发现、忽略规则、项目服务及所有现有 lint 行为。只改 lockfile 或 package.json 许可证不能解决源代码授权。
- Istanbul 覆盖率链：必须保持 V8 覆盖率映射、分支/行统计和既有 90%/85% 阈值语义；当前没有完成替换。
- tsup source-map 子链：必须保持 ESM、DTS、源码映射、browser 构建及 tree-shaking 的实际行为；当前没有完成替换。

没有复制第三方太乙程序或改写第三方许可证。现有 BSD/BlueOak/Python-2.0 条目仍真实违反本项目的限定白名单，故发版保持阻断。
路径审计脚本为 `scripts/audit-license-paths.mjs`；全量审计仍由未改动的 `scripts/check-licenses.mjs` 执行。
