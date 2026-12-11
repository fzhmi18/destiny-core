import type { CanonEntryZh } from '../index.js';
/** Classical facts and independently authored conversion-policy notes. */
export const SPRINT_B_ZH: Readonly<Record<string, CanonEntryZh>> = {
  'qimen:calendar.zhirun': {
    clauseKey: 'qimen:calendar.zhirun',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '奇门遁甲统宗卷一·置闰',
    modernSummaryZh:
      '以甲己符头每五日一元、十五日一节，超神达所选九日界时在芒种或大雪重行三元；输出符头、历节、实际节气与闰奇证据。',
  },
  'qimen:plate.feipan': {
    clauseKey: 'qimen:plate.feipan',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '御定奇门宝鉴陶氏例；项目飞盘约定',
    modernSummaryZh:
      '陶氏九干及符使锚点作为参照；完整星门神采用明确项目约定：九星九宫飞布、八门跳中、八神阳顺阴逆，不冒称完整古本复原。',
  },
  'qizheng:baseline.mansions': {
    clauseKey: 'qizheng:baseline.mansions',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '皇朝通志卷十九·乾隆九年测二十八宿宫度',
    modernSummaryZh:
      '采用清代1744年分值转录，28界闭合360度，按每年51角秒线性岁差作显式换算。角胃柳另有转录异文；不冒称仪象考成秒级定本。古宿选项将汉宿度归一化并以项目角宿原点对齐。',
  },
  'qizheng:baseline.ziqi': {
    clauseKey: 'qizheng:baseline.ziqi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '清史稿卷四十八、五十；时宪志二',
    modernSummaryZh:
      '癸亥1743年冬至次日子正为历元。冬至原点七宫17度50分14秒53微，60微一秒，转换春分原点为137.8374675926度；日行126.720777角秒。UTC+8子正为项目现代换算，周期由速度反算，不硬置28现代年。',
  },
  'qizheng:limits.project': {
    clauseKey: 'qizheng:limits.project',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '星学大成诸限歌；用户确认项目约定',
    modernSummaryZh:
      '洞微命15、相10、福11、官15、迁8、疾7、妻11、奴男田各4.5、兄5、财4.5；财宫古歌另见5年。命宫每剩一度折0.5年。三条竹罗比较路径按命度加0、120、240度起算，各28年一周；为项目约定，非古法逐宫配年的竹罗标准。',
  },
  'taiyi:epoch.day': {
    clauseKey: 'taiyi:epoch.day',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '太乙金镜式经卷一；古今律历考卷六十五',
    modernSummaryZh:
      '公开现代校准：公历2000-01-07、JDN2451551配积日708047281，差705595730。沿用古例甲申相位，但古历六月八日与后考九日有争议；不声称已证古今连续纪日。自定义历元日期、积日、来源与六十日相位须明确。',
  },
  'taiyi:strategy.classical_advantage': {
    clauseKey: 'taiyi:strategy.classical_advantage',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '太乙金镜式经卷三、卷六',
    modernSummaryZh:
      '保留主客定三算及掩迫关囚证据。无阻格时给算数比较倾向；遇阻格仍须具体胜负救应，不将掩迫关囚一律断成平局。现代行动层可标僵持，经典裁决同时明示未决。',
  },
  'taiyi:huayao.year_stem': {
    clauseKey: 'taiyi:huayao.year_stem',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '古今图书集成艺术典六九八·年干化曜表',
    modernSummaryZh:
      '按原影像48页独立录入天元官星、干元星、父母星三行十干。辛壬官星五福，甲丁小游；年干表与日干表分别求值。',
  },
  'qizheng:dignity.sun.shengdian': {
    clauseKey: 'qizheng:dignity.sun.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阳升殿：按本曜所属四宿求升殿，非以所在宫替代宿度。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.sun.rumiao': {
    clauseKey: 'qizheng:dignity.sun.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阳入庙：所选宫诀支索引为[10]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.sun.wang': {
    clauseKey: 'qizheng:dignity.sun.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阳旺：所选宫诀支索引为[5, 10]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.sun.xi': {
    clauseKey: 'qizheng:dignity.sun.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阳喜：所选宫诀支索引为[2]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.sun.le': {
    clauseKey: 'qizheng:dignity.sun.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阳乐：所选宫诀支索引为[6]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.sun.xian': {
    clauseKey: 'qizheng:dignity.sun.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阳陷：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.moon.shengdian': {
    clauseKey: 'qizheng:dignity.moon.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阴升殿：按本曜所属四宿求升殿，非以所在宫替代宿度。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.moon.rumiao': {
    clauseKey: 'qizheng:dignity.moon.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阴入庙：所选宫诀支索引为[10]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.moon.wang': {
    clauseKey: 'qizheng:dignity.moon.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阴旺：所选宫诀支索引为[9]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.moon.xi': {
    clauseKey: 'qizheng:dignity.moon.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阴喜：所选宫诀支索引为[3]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.moon.le': {
    clauseKey: 'qizheng:dignity.moon.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阴乐：所选宫诀支索引为[7]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.moon.xian': {
    clauseKey: 'qizheng:dignity.moon.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '太阴陷：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.jupiter.shengdian': {
    clauseKey: 'qizheng:dignity.jupiter.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '木星升殿：按本曜所属四宿求升殿，非以所在宫替代宿度。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.jupiter.rumiao': {
    clauseKey: 'qizheng:dignity.jupiter.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '木星入庙：所选宫诀支索引为[11]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.jupiter.wang': {
    clauseKey: 'qizheng:dignity.jupiter.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '木星旺：所选宫诀支索引为[7, 11]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.jupiter.xi': {
    clauseKey: 'qizheng:dignity.jupiter.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '木星喜：所选宫诀支索引为[7]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.jupiter.le': {
    clauseKey: 'qizheng:dignity.jupiter.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '木星乐：所选宫诀支索引为[2, 11]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.jupiter.xian': {
    clauseKey: 'qizheng:dignity.jupiter.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '木星陷：所选宫诀支索引为[0]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mars.shengdian': {
    clauseKey: 'qizheng:dignity.mars.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '火星升殿：按本曜所属四宿求升殿，非以所在宫替代宿度。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mars.rumiao': {
    clauseKey: 'qizheng:dignity.mars.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '火星入庙：所选宫诀支索引为[3]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mars.wang': {
    clauseKey: 'qizheng:dignity.mars.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '火星旺：所选宫诀支索引为[1]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mars.xi': {
    clauseKey: 'qizheng:dignity.mars.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '火星喜：所选宫诀支索引为[8]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mars.le': {
    clauseKey: 'qizheng:dignity.mars.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '火星乐：所选宫诀支索引为[3, 10]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mars.xian': {
    clauseKey: 'qizheng:dignity.mars.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '火星陷：所选宫诀支索引为[9]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.saturn.shengdian': {
    clauseKey: 'qizheng:dignity.saturn.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '土星升殿：按本曜所属四宿求升殿，非以所在宫替代宿度。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.saturn.rumiao': {
    clauseKey: 'qizheng:dignity.saturn.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '土星入庙：所选宫诀支索引为[1]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.saturn.wang': {
    clauseKey: 'qizheng:dignity.saturn.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '土星旺：所选宫诀支索引为[3, 4]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.saturn.xi': {
    clauseKey: 'qizheng:dignity.saturn.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '土星喜：所选宫诀支索引为[6]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.saturn.le': {
    clauseKey: 'qizheng:dignity.saturn.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '土星乐：所选宫诀支索引为[0, 1]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.saturn.xian': {
    clauseKey: 'qizheng:dignity.saturn.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '土星陷：所选宫诀支索引为[5]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.venus.shengdian': {
    clauseKey: 'qizheng:dignity.venus.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '金星升殿：按本曜所属四宿求升殿，非以所在宫替代宿度。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.venus.rumiao': {
    clauseKey: 'qizheng:dignity.venus.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '金星入庙：所选宫诀支索引为[4]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.venus.wang': {
    clauseKey: 'qizheng:dignity.venus.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '金星旺：所选宫诀支索引为[6, 11]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.venus.xi': {
    clauseKey: 'qizheng:dignity.venus.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '金星喜：所选宫诀支索引为[5]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.venus.le': {
    clauseKey: 'qizheng:dignity.venus.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '金星乐：所选宫诀支索引为[4, 9]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.venus.xian': {
    clauseKey: 'qizheng:dignity.venus.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '金星陷：所选宫诀支索引为[2]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mercury.shengdian': {
    clauseKey: 'qizheng:dignity.mercury.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '水星升殿：按本曜所属四宿求升殿，非以所在宫替代宿度。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mercury.rumiao': {
    clauseKey: 'qizheng:dignity.mercury.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '水星入庙：所选宫诀支索引为[6]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mercury.wang': {
    clauseKey: 'qizheng:dignity.mercury.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '水星旺：所选宫诀支索引为[0, 5]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mercury.xi': {
    clauseKey: 'qizheng:dignity.mercury.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '水星喜：所选宫诀支索引为[4]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mercury.le': {
    clauseKey: 'qizheng:dignity.mercury.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '水星乐：所选宫诀支索引为[5, 8]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.mercury.xian': {
    clauseKey: 'qizheng:dignity.mercury.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '水星陷：所选宫诀支索引为[10]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.rahu.shengdian': {
    clauseKey: 'qizheng:dignity.rahu.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '罗喉升殿：所选宫诀支索引为[3, 9]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.rahu.rumiao': {
    clauseKey: 'qizheng:dignity.rahu.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '罗喉入庙：所选宫诀支索引为[2, 6]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.rahu.wang': {
    clauseKey: 'qizheng:dignity.rahu.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '罗喉旺：所选宫诀支索引为[3]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.rahu.xi': {
    clauseKey: 'qizheng:dignity.rahu.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '罗喉喜：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.rahu.le': {
    clauseKey: 'qizheng:dignity.rahu.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '罗喉乐：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.rahu.xian': {
    clauseKey: 'qizheng:dignity.rahu.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '罗喉陷：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ketu.shengdian': {
    clauseKey: 'qizheng:dignity.ketu.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '计都升殿：所选宫诀支索引为[3, 9]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ketu.rumiao': {
    clauseKey: 'qizheng:dignity.ketu.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '计都入庙：所选宫诀支索引为[5, 11]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ketu.wang': {
    clauseKey: 'qizheng:dignity.ketu.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '计都旺：所选宫诀支索引为[3]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ketu.xi': {
    clauseKey: 'qizheng:dignity.ketu.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '计都喜：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ketu.le': {
    clauseKey: 'qizheng:dignity.ketu.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '计都乐：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ketu.xian': {
    clauseKey: 'qizheng:dignity.ketu.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '计都陷：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.yuebei.shengdian': {
    clauseKey: 'qizheng:dignity.yuebei.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '月孛升殿：所选宫诀支索引为[2, 8]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.yuebei.rumiao': {
    clauseKey: 'qizheng:dignity.yuebei.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '月孛入庙：所选宫诀支索引为[7]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.yuebei.wang': {
    clauseKey: 'qizheng:dignity.yuebei.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '月孛旺：所选宫诀支索引为[2]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.yuebei.xi': {
    clauseKey: 'qizheng:dignity.yuebei.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '月孛喜：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.yuebei.le': {
    clauseKey: 'qizheng:dignity.yuebei.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '月孛乐：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.yuebei.xian': {
    clauseKey: 'qizheng:dignity.yuebei.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '月孛陷：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ziqi.shengdian': {
    clauseKey: 'qizheng:dignity.ziqi.shengdian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '紫气升殿：所选宫诀支索引为[2, 8]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ziqi.rumiao': {
    clauseKey: 'qizheng:dignity.ziqi.rumiao',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '紫气入庙：所选宫诀支索引为[8]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ziqi.wang': {
    clauseKey: 'qizheng:dignity.ziqi.wang',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '紫气旺：所选宫诀支索引为[8]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ziqi.xi': {
    clauseKey: 'qizheng:dignity.ziqi.xi',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '紫气喜：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ziqi.le': {
    clauseKey: 'qizheng:dignity.ziqi.le',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '紫气乐：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
  'qizheng:dignity.ziqi.xian': {
    clauseKey: 'qizheng:dignity.ziqi.xian',
    publicDomainVerified: true,
    interpretationStatus: 'structural_only',
    canonTitle: '果老星宗卷五·升殿；卷十五·入庙旺喜乐殿垣忌躔诸歌',
    modernSummaryZh:
      '紫气陷：所选宫诀支索引为[]（子0至亥11）。未载此曜此态的条目只表示本注册表未立断，不由相生相克或他态反推；转录状态与条文来源随求值保留。',
  },
};
