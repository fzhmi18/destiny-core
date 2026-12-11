# RuleOverlay SDK v1

从 `destiny-core/graph` 导入 `parseRuleOverlay`、`serializeRuleOverlay`、`hashRuleOverlay`、
`applyRuleOverlay`；类型从 `destiny-core/types` 导入。完整工作示例见
[private-overlay.ts](../packages/destiny-core/examples/private-overlay.ts)。

`RuleOverlay` 使用 `schemaVersion: '1.0'` 和独立 semver `version`。旧 envelope 未指定 schemaVersion
时，数字版本 `1`/`1.0` 在解析边界规范成 `1.0.0`。新 envelope 必须写完整版本。
不支持的 schema、未知字段、重复 customRuleId、非法系统/主题/状态、非有限数值、函数和超预算 AST 均拒绝。
限制为最多 1000 规则，每规则最多 100 动作，JSON 深度 40、节点数 50000、wire 文本 2 MB。

条件为声明式 `node_exists/node_payload_eq/edge_matches/and/or/not`，无 eval、网络或动态代码。
`node_payload_eq.field` 是顶层字段，不是路径表达式。and/or 不接受空集合。
系统未激活则该系统规则不执行；无 activeSystems 的基础图保留早期兼容语义，允许规则匹配 kernel 节点。

动作有 `emit_derived_node`（私有神煞等）、`override_edge_state`、`adjust_theme_weight`（delta）
及 `scale_theme_weight`（factor 0–100）。先按 priority 降序，再按 ruleId 的 code-unit 顺序执行；
同一规则动作按数组顺序执行。条件观察当前图，包括先前规则新增的节点/边状态。
神煞节点最多 derived/heuristic；私有断法不能直接发布 exact 结论。
权重按六位小数规范，溢出失败；主题权重没有 0–100 分数范围，产品投影负责评分。

任何已有 nodeId（包括核心节点）不可覆盖；同一次 overlay 或先前 overlay 对同一 edgeId 的多次写入
均报 conflict。不存在的边报错；不按优先级偷偷覆盖。权重动作是显式顺序合成，允许多次调整。
任何失败都不会改动原始图；返回新图及重新绑定的 query。overlay 数组顺序是语义的一部分。
修改边状态后仍须 `runInvariantChecks`，它不允许绕过六爻权限等体系不变量。

`targetGraphHash` 是可选的应用前乐观锁，避免规则应用到错误盘；同 overlayId 不允许重复应用。
每次应用都生成 `overlayBindings`：overlayId、version、完整规范内容 overlayHash、baseGraphHash。
即使没有命中，版本、规则或私有释义变动也会改变 graphHash。原图不带 overlayBindings 时保留原哈希结构。
`overlayHitTrace` 记录实际命中及 affectedIds；不命中仍有绑定记录。

`clauseDefinitions` 是私有 clauseKey→释义表，应用展示层读取，不写入公共原典包。
释义参与 overlayHash；整份 JSON 应在大师私有仓库/租户存储中管理。graph 包含内容哈希而不复制整份释义。
重建审计需要按内容哈希找到当时的 overlay JSON，不能只保存可变的 overlayId。
序列化是规范 JSON，不是数字签名或授权；租户权限、访问控制与签名验真由宿主应用负责。
