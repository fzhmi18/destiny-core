# destiny-core

[![License: AGPL v3 / Commercial](https://img.shields.io/badge/License-AGPLv3%20%2F%20Commercial-blue.svg)](LICENSE)
[![npm version](https://img.shields.io/npm/v/destiny-core.svg)](https://www.npmjs.com/package/destiny-core)
[![@destiny-core/mcp-server](https://img.shields.io/npm/v/@destiny-core/mcp-server.svg?label=%40destiny-core%2Fmcp-server)](https://www.npmjs.com/package/@destiny-core/mcp-server)

## 官方案例与在线体验（Live Showcase）

- [官网案例](https://lchj.cc/)：官方品牌与生态展示。
- [在线排盘体验](https://dkline.lchj.cc/)：基于本核心库思想构建的在线排盘与命运 K 线商业实践入口。

双协议：开源免费使用须遵守 AGPL-3.0-only；闭源商业 SaaS、OEM 与企业豁免授权见 [商业授权](LICENSE-COMMERCIAL.md) 或访问官网。自营产品声明及权利边界见商业授权说明。

面向 Node.js、Web Worker 与 Edge 的确定性术数计算内核。ESM、TypeScript 声明、按子路径导入；
数值引擎与原典语料分离，图节点保留信心等级、证据及不可观测限制。

当前主库版本为 `1.2.0`，**完整发布门禁已通过，生产依赖审计无已知漏洞**，主包 [`destiny-core`](https://www.npmjs.com/package/destiny-core) 与全部 7 个 [`@destiny-core/*`](https://www.npmjs.com/org/destiny-core) 子包均已发布至 npm。
`main` 与 [`v1.0.0`](https://github.com/fzhmi18/destiny-core/tree/v1.0.0) / [`v1.1.0`](https://github.com/fzhmi18/destiny-core/tree/v1.1.0) / [`v1.2.0`](https://github.com/fzhmi18/destiny-core/tree/v1.2.0) 标签
已推送至 GitHub 并核对远端哈希一致。
依赖许可证执行生产与开发双口径门禁，最新发布验收见 [v1.2.0 门禁报告](tasks/v1.2/gates.json)。
当前能力、规则约定与观测边界见 [API 文档](docs/API.md) 和 [v1.2.0 原生 API 接入说明](docs/v1.2-api.md)；MCP、CLI 与 Skill 验收见 [Phase 6B 报告](tasks/phase6b-acceptance.md)。

v1.2.0 新增宿曜二十七宿与八宅个人吉方原生 API（也从 `destiny-core` 根入口导出）：

- `destiny-core/systems/mansion27`：`resolveMansion27ForBirth(timeContext)` 解析本命宿，`evaluateMansion27Relation(left, right)` 计算双向宿曜关系。
- `destiny-core/systems/fengshui`：`evaluateBazhaiPersonalDirections({ birthYear, gender })` 返回命卦、东/西四命及四吉四凶方；`birthYear` 使用立春太阳年。

参数、返回结构、历法约定及对应 MCP 工具见 [v1.2.0 接入说明](docs/v1.2-api.md)。

## 快速安装

```sh
npm install destiny-core
# 或使用 pnpm
pnpm add destiny-core
```

```ts
import { executeDestinyDag } from 'destiny-core/graph';
import { baziPlugin } from 'destiny-core/systems/bazi';
import { projectBaziKline } from 'destiny-core/projectors/kline';

const graph = executeDestinyDag({
  time: { localIso: '1990-06-15T12:00:00', explicitUtcOffsetMinutes: 480,
    latitudeDeg: 31.2, longitudeDeg: 121.5 },
  plugins: [baziPlugin], systemInputs: { bazi: { gender: 'male' } }, mode: 'full',
});
const series = projectBaziKline(graph, { startAge: 0, endAge: 100 });
console.log(graph.graphHash, series.annualBars.length);
```

| 包 / 子路径 | 用途 |
|---|---|
| `destiny-core/kernel`、`primitives` | 时区、历法、天文、时间政策、干支五行、纯 JS SHA-256 |
| `destiny-core/graph`、`graph/invariants`、`plugin` | DAG、图哈希、RAG、RuleOverlay、图不变量与插件协议 |
| `destiny-core/systems/{bazi,ziwei,astrology,liuyao,qimen,meihua,cards,almanac,fengshui,mansion27}` | 各体系明确参数的计算入口，含宿曜二十七宿与八宅个人吉方 |
| `destiny-core/projectors/{workbench,kline,synastry,naming,auspicious}`、`synthesis`、`verifier` | 工作台、投影、合参、证据与结构化声明核验 |
| `@destiny-core/canon-zh`、`@destiny-core/canon-en` | 独立的原典术语/释义加载器；English 包执行 zero-CJK 门禁 |
| `@destiny-core/rag-cases` | 194 条首批古例特征、来源、引擎锁、JSONL 与 SQL 导入模板 |
| `@destiny-core/plugin-{liuren,qizheng,taiyi}` | 已有真实四节点插件；完整能力与待校勘边界见 Phase 5A/5B/[5C 报告](tasks/phase5c-acceptance.md) |

完整可调用契约见 [API](docs/API.md)，所有子路径的 minified/gzip 体积见 [尺寸审计](docs/BUNDLE_SIZES.md)。
迁移到 DestinyKLine 见 [接入规范](docs/DESTINYKLINE_MIGRATION.md)；私有规则见
[RuleOverlay SDK](docs/RULE_OVERLAY.md) 和 [可执行例子](packages/destiny-core/examples/private-overlay.ts)。
案例契约、标注边界与 PostgreSQL/pgvector 导入见 [rag-cases](packages/rag-cases/README.md)。

最小安装使用独立子路径，例如 `destiny-core/kernel`、`destiny-core/systems/bazi`、
`destiny-core/projectors/kline`。`iztro`、`caelus`、`@soul-atelier/xuankong` 为 optional peer；
使用紫微、占星、风水时分别安装对应 peer，使用静态汇总全部体系的根入口时须安装三者。
开发测试保留这些库，生产依赖闭包不强制安装它们。

日期入口严格校验公历月长、闰年与农历实际月长/闰月，不接受滚日。
`InvalidCalendarDateError.code` 为 `ERR_INVALID_CALENDAR_DATE`，
`InvalidCoordinateError.code` 为 `ERR_INVALID_COORDINATE`；两者均继承 `RangeError`。
K 线 full 的 `traceNodeIds` / `traceEdgeIds` 仅引用输入图中的实体，可交给 `packEvidence`；
`dynamicEventIds` / `bullishEventIds` / `bearishEventIds` 是投影本地事件，不作为图边引用。
兼容字段 `bullishEdgeIds` / `bearishEdgeIds` 保留为空；数值不受这些证据字段影响。
通过 `runInvariantChecks(graph, { klineSeries: [series] })` 校验同图引用完整性。
`buildSynthesisStep` 的第三参接受 `referenceYear`、`asOfUtcMs`、`ianaTimeZone`，
将春节–立春交错窗告警传播到图限制与工作台；裸择吉也返回标准 `observabilityLimitations`。

## 本地验证

Node.js >=20.11，pnpm 9.15.5；按锁文件安装：`corepack pnpm install --frozen-lockfile`。

```sh
corepack pnpm run build
corepack pnpm run typecheck
corepack pnpm run test:coverage
corepack pnpm run lint
corepack pnpm run check:licenses
node scripts/build-rag-cases.mjs
node scripts/audit-bundles.mjs
node scripts/audit-isomorphism.mjs
node scripts/generate-api-docs.mjs
# 一次运行全部检查并保留失败项，不因许可证失败跳过其余检查：
node scripts/release-audit.mjs
```

完整 release audit 使用已安装工具，无网络下载；输出到 `tasks/audit/`，任何失败返回非零。
许可证门禁分别检查自家 8 包双协议与外部生产闭包的 `dependencies` 和 `optionalDependencies`，外部生产依赖仅允许 MIT / ISC / Apache-2.0 / BSD-2-Clause / BSD-3-Clause；
开发依赖闭包另允许 BSD-2-Clause / BSD-3-Clause / 0BSD / BlueOak-1.0.0 / Python-2.0 / CC0-1.0。
两种外部依赖口径均拒绝任何 GPL / AGPL / LGPL / SSPL；未安装的平台可选包在清单中单列。
ESLint 保持分层规则，`lint` 拒绝任何告警，`audit:lint` 另硬锁零行数逃生舱。
`audit-isomorphism` 将全量套件分别绑定到编译后 Node ESM 与 browser IIFE 的隔离 VM 全局，
Worker 环境不提供 process/require/Buffer。它是模拟 Worker 验证，不声称已跑真实浏览器。
全量测试的原典盘事实比对、边界与不变量仍执行，另对所有捕获的图哈希逐项比较。

Lite/Full、流派、时间政策和 overlay 都会影响结果身份；持久化原始输入、完整 profile、
coreVersion、graphHash、signatureHash、overlayBindings 及限制。计算结果不构成医学或投资建议，
传统历史“应验”也不等同于独立事实或科学预测证据。

第一方代码采用 [AGPL-3.0-only](LICENSE) 或 [商业授权](LICENSE-COMMERCIAL.md)；古典原文的公版来源与新撰摘要许可按各语料包说明。
依赖须另按其许可证履行义务，仓库许可不会改变上游许可。

## MCP Server integration

Quick start via npm (no local build required):

```json
{
  "mcpServers": {
    "destiny-core": {
      "command": "npx",
      "args": ["-y", "@destiny-core/mcp-server"]
    }
  }
}
```

Or build from source with Node >=20.11 and pnpm 9.15.5:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm build
```

Configure an MCP client (Codex, Claude Code or another stdio client) with an absolute checkout path:

```json
{
  "mcpServers": {
    "destiny-core": {
      "command": "node",
      "args": ["/absolute/path/destiny-core/packages/mcp-server/dist/bin.js"]
    }
  }
}
```

On Windows use an absolute path such as `D:/AI/Github/mingli/destiny-core/packages/mcp-server/dist/bin.js`. The server exposes 12 tools and metadata resources for systems and rule profiles. Stdout is reserved for MCP. Graph hashes are cached per connection (64 entries); a new connection must calculate again or use the supported inline `natal` input.

## Agent Skill installation and CLI

The standard skill is [skills/destiny-core/SKILL.md](skills/destiny-core/SKILL.md). Link or copy `skills/destiny-core` into the agent's skills directory (for example `~/.codex/skills/destiny-core` or `~/.claude/skills/destiny-core`). When copied outside this checkout, set `DESTINY_CORE_CLI` to the absolute `packages/mcp-server/dist/cli.js` path. The checkout and its built dependencies must remain available. No MCP setup is required for terminal use.

```sh
node skills/destiny-core/scripts/run-destiny.mjs list-tools --json
node skills/destiny-core/scripts/run-destiny.mjs schema destiny_calculate_natal
node skills/destiny-core/scripts/run-destiny.mjs call destiny_calculate_natal --input-file natal.json
```

The package also exposes the `destiny-cli` executable. `call` accepts exactly one of `--input JSON`, `--input-file PATH`, or `--stdin`. Prefer UTF-8 input files on PowerShell to avoid shell quoting and encoding differences. Calls print the shared JSON envelope to stdout and return nonzero on errors. The wrapper forwards arguments without shell interpolation or external dependencies and works from any working directory.

Use `session --stdin` for JSON Lines requests (`{"tool":"...","input":{...}}`) sharing one Handler/cache. Read each envelope before sending requests that reference its graphHash. This enables relationship, participant election and non-natal verification workflows without MCP. A one-shot call starts an empty cache; inline `natal` is supported only where the tool schema declares it.

The Skill mandates calculation, on-demand canon/case retrieval, claim verification and correction before interpretation, explicit rule profiles, and faithful disclosure of all limitations and evidence conflicts. See its [workflow SOP](skills/destiny-core/references/workflow-sop.md).
