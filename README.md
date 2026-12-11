# destiny-core

面向 Node.js、Web Worker 与 Edge 的确定性术数计算内核。ESM、TypeScript 声明、按子路径导入；
数值引擎与原典语料分离，图节点保留信心等级、证据及不可观测限制。

当前主库版本字段为 `1.0.0`，**本地发版审计未全部通过，尚未发布**。
严格许可证政策的工具链依赖不合格项见 [Phase 4 验收报告](tasks/phase4-acceptance.md)。
各术数已实现能力与仍缺失的流派/原典校勘见 [Phase 3 报告](tasks/phase3-acceptance.md)。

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
| `destiny-core/systems/{bazi,ziwei,astrology,liuyao,qimen,meihua,cards,almanac,fengshui}` | 各体系明确参数的计算入口 |
| `destiny-core/projectors/{workbench,kline,synastry,naming,auspicious}`、`synthesis`、`verifier` | 工作台、投影、合参、证据与结构化声明核验 |
| `@destiny-core/canon-zh`、`@destiny-core/canon-en` | 独立的原典术语/释义加载器；English 包执行 zero-CJK 门禁 |
| `@destiny-core/rag-cases` | 194 条首批古例特征、来源、引擎锁、JSONL 与 SQL 导入模板 |
| `@destiny-core/plugin-{liuren,qizheng,taiyi}` | 插件扩展脚手架；不等同于完整计算引擎 |

完整可调用契约见 [API](docs/API.md)，所有子路径的 minified/gzip 体积见 [尺寸审计](docs/BUNDLE_SIZES.md)。
迁移到 DestinyKLine 见 [接入规范](docs/DESTINYKLINE_MIGRATION.md)；私有规则见
[RuleOverlay SDK](docs/RULE_OVERLAY.md) 和 [可执行例子](packages/destiny-core/examples/private-overlay.ts)。
案例契约、标注边界与 PostgreSQL/pgvector 导入见 [rag-cases](packages/rag-cases/README.md)。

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
`audit-isomorphism` 将全量套件分别绑定到编译后 Node ESM 与 browser IIFE 的隔离 VM 全局，
Worker 环境不提供 process/require/Buffer。它是模拟 Worker 验证，不声称已跑真实浏览器。
全量测试的原典盘事实比对、边界与不变量仍执行，另对所有捕获的图哈希逐项比较。

Lite/Full、流派、时间政策和 overlay 都会影响结果身份；持久化原始输入、完整 profile、
coreVersion、graphHash、signatureHash、overlayBindings 及限制。计算结果不构成医学或投资建议，
传统历史“应验”也不等同于独立事实或科学预测证据。

代码采用 [MIT](LICENSE)；古典原文的公版来源与新撰摘要许可按各语料包说明。
依赖须另按其许可证履行义务，仓库许可不会改变上游许可。
