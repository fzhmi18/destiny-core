# Phase 2 验收报告

日期：2026-12-11（Asia/Shanghai）。

## 验收结论

**工程门禁通过；尚不能宣告用户清单的完整业务验收通过。**

已交付可执行的紫微/西占 DAG、时序互证引擎、证据闭包、事实核验器及参考测试。主要未完成项是《全书》格局的完整成败规则库：当前只有 5 项显式候选规则，结果保留 `candidate` / `impaired_candidate`，没有把少量结构匹配包装成完整大师判断。三派四化预设还需要逐版本的原典校勘，尤其不能把流派名当成唯一历史版本。

## 交付与边界

| 范围 | 已落地 | 保留项 |
| --- | --- | --- |
| 紫微规则配置 | 三种 school；完整十干显式四化表；三个四化预设；闰月三口径、晚子两口径、流年两基准、斗君/太岁流月 | 四化预设不是所有历史版本的最终校勘结论；罕见闰十二月整月作下月时拒绝隐式跨年干处理 |
| Z1 | 十二宫、五行局、命身宫/主、来因宫、三方四正、本对线、相邻宫和六合对应宫 | 输出结构事实，不把拓扑直接解释成命运结论 |
| Z2 | 上游完整原生星曜、七档亮度、对宫借主星、`borrowed`、来源宫与折减系数 | 借星保留为独立节点，不改变原生四化落宫 |
| Z3 | 恰好 48 条 `SIHUA_FLY`；向心/离心自化边；双禄交流、禄马交互、三组煞曜夹生年忌检测 | 不把所有宫干飞忌一概当成生年忌 |
| Z4 | 五项有前提和破局证据的候选规则；60 星系位置索引 | **完整经典格局成败库未完成**；60 星系为索引，不是 60 篇解释正文 |
| 紫微动态与合盘 | 本命/大限/年/月/日映射；两层接触及三层叠禄/叠忌与对宫忌；六线诊断数据；双向 96 条双人互飞记录 | 解释性判断范围仍受格局库覆盖限制 |
| A1 | 十行星、南北交点、凯龙、平均莉莉丝、四轴、昼夜福点；角秒数值、速度、逆行/停滞、太阳光线状态 | 角秒字段表示数值单位，**不表示亚角秒精度** |
| A2 | 五种分宫；高纬 Placidus/Koch 失败自动降级并告警；劫夺星座、宫主落宫、定位链/终极定位/环路、庙位接纳与互容边 | 接纳/互容目前以庙位为规则范围，未扩展全部古典接纳强度体系 |
| A3 | 主次相位、精确误差、入/出/精确相位；七种复合结构 | 群星明确采用同星座至少三颗的口径 |
| A4 | 四元素/三模式、昼夜盘、Lilly +5/+4/+3/+2/+1/-5/-4 分项、宫位力量表 | 使用 Lilly 界限和水象昼夜皆火星规则，未冒用 caelus 默认的埃及界限/Dorothean 表 |
| 西占动态 | 精确行运、留点分段和重复过境；食相落宫；次限、太阳弧、太阳返照时刻/盘、年度小限与年主、空亡/逆行择时、大周期事件 | 动态函数显式调用，默认本命图不会自动包含任意未来时间窗的所有动态事实 |
| 西占合盘 | 比较盘相位、中点组合盘和组合轴 | 180° 对跖中点返回歧义，不任意选一侧 |
| L3 | 统一八领域、可扩展 adapter、L0 UTC 真正交集、春节/立春 warning、三种关系且不平均冲突 | 默认标签映射中立；有方向的互证需要提供带出处的 `LifeDomainEvidence`，没有完整自动解释规则库 |
| Projectors | 财富库与财田证据、各阶段分配及跨阶段外部流量守恒；三体系合盘报告 | 金额为调用方输入，不从命理分数生成货币金额 |
| L4 | EvidencePacker 节点/边依赖闭包及哈希；工作台紫微/西占检查数据；`comparisonGraphs`、边元数据/端点/权重 GraphDiff | 自动对照时应传入同范围的比较图 |
| L5 | `graph.query`、组合谓词、嵌套路径、定向边/元数据；结构化断言与限定中文语法；置信度膨胀拒绝 | 未解析的自然语言保持未核验；不把无法理解的文本判真 |
| 查表包 | 双语规则、赋文、14 个星体标签、12 宫与 11 相位标签；双语键一致 | 未完成完整《全书》格局/赋文整理 |

## 验证结果

最终命令 `corepack pnpm run gate` 返回 **0**，日志见 [phase2-gate.log](phase2-gate.log)。

| 检查 | 结果 |
| --- | --- |
| 许可证 | 252 个包通过许可白名单 |
| canon-en 零 CJK | 通过 |
| destiny-core 零语料 | 通过 |
| ESLint | 通过，无遗留 warning |
| 全工作区类型检查、ESM 与声明构建 | 通过 |
| 测试 | **15 文件、295 测试通过** |
| 全局行/分支覆盖率 | **98.05% / 90.44%** |
| 紫微行/分支覆盖率 | **98.93% / 83.90%** |
| 西占行/分支覆盖率 | **98.46% / 90.00%** |
| verifier 行/分支覆盖率 | **96.86% / 95.23%** |
| Prettier 全仓检查 | 通过 |
| 现有 Phase 0/1 基准 | 通过，见 [phase2-bench.log](phase2-bench.log)；不代表新增 Phase 2 性能基准 |
| git diff --check | 通过 |

已移除 Phase 1 对紫微、西占、synthesis、verifier 的覆盖率排除；L5 实现移入 `claims.ts`，避免 `index.ts` 的通用排除隐藏实现覆盖率。

参考集采用固定输入和冻结数值，不在测试中重算期望值：

- **紫微 80 盘**：来自 iztro 2.6.5 直接调用，覆盖 1960–2039 的不同年月日、时辰、性别，核对十二宫、命身主、五行局与主星/亮度。用于适配回归，**不是独立于 iztro 的历史流派正确性证明**。
- **西占 80 时刻、800 行星黄经**：1920–2078，astronomy-engine 与 caelus 0.26.0 的独立实现交叉验证。容差 **60 角秒**；本次样本最大差 **43.620967 角秒**（2078-08-26，月亮），平均差 **3.389520 角秒**。没有达到或声称亚角秒独立验证。
- 另含真实土星顺行/逆行/顺行三次精确成相、同一扫描步内留点两侧成相、高纬降级、福点昼夜公式、Lilly 分项、全部七种相位拓扑、三层叠化、金额守恒、时间冲突、中文事实和置信度检查。
- 参考值刷新脚本为 `scripts/generate-phase2-fixtures.mjs`，只能显式运行；不属于 test/gate。

## API 起点

```ts
import {
  executePhase2Dag,
  verifyAiClaims,
  packEvidence,
  projectMasterWorkbench,
} from 'destiny-core';

const graph = executePhase2Dag({
  time: {
    localIso: '1990-06-15T12:00:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.2,
    longitudeDeg: 121.5,
  },
  gender: 'male',
  systemInputs: { bazi: { targetYear: 2024 } },
});

const claims = verifyAiClaims(graph, '年柱为庚午。太阳在双子座。');
const evidence = packEvidence(graph, ['astrology:a4:scores']);
const workbench = projectMasterWorkbench({ graph });
```

`ziweiProfile` / `astrologyProfile` 为独立扩展配置；Phase 2 图的 profile ID 包含它们的指纹。`comparisonGraphs` 可放入三种紫微流派或现代/古典西占图。`graph.query` 是不可枚举的方法，不进入序列化或图哈希；overlay 后会重新绑定到新图。

L3 使用 `buildSynthesisStep`，依赖可声明为 `20_plugin_bazi`、`ziwei:Z4`、`astrology:A4`。每条证据必须引用所属体系的真实节点；动态证据必须带 L0 时间片。静态证据与动态证据不混合互证。

## 来源与后续完整验收条件

依赖与接口：[iztro 配置文档](https://docs.iztro.com/posts/config-n-plugin)、[iztro 仓库](https://github.com/SylarLong/iztro)、[caelus](https://github.com/heavyblotto/caelus)、[Astronomy Engine](https://github.com/cosinekitty/astronomy)。

经典依据：[《紫微斗数全书》卷一](https://zh.wikisource.org/wiki/紫微斗數全書/卷一)、[Lilly 原文的尊贵度说明](https://zodiac.stream/library/lilly/20-of-the-essentiall-dignities-of-the-planets/)、[Lilly 表的转录及金牛界限印误说明](https://umbrielastrology.com/library/lilly-table-of-dignities.html)。

后续完整业务验收至少需要：扩充并逐条固定经典格局必要条件/破格条件及正反例；对三派四化所指的具体书本版本建立原典来源矩阵；补充独立专家或出版命盘的紫微样例；按实际产品精度目标决定是否增加更高精度的独立天文参考集。当前没有提交、合并或发布这些修改。
