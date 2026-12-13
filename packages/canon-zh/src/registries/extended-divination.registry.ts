import type { RawCanonEntryZh } from '../index.js';
const entries: Record<string, RawCanonEntryZh> = {};
function add(
  key: `${string}:${string}`,
  title: string,
  summary: string,
  source = 'destiny-core v1.3 原创结构规范',
) {
  entries[key] = {
    clauseKey: key,
    canonTitle: title,
    modernSummaryZh: summary,
    sourceBook: source,
    eraOrAuthor: 'destiny-core 项目作者',
    editionNote: '独立编写的结构摘要；未复制现代注释或旧包语料。',
    licenseBasis: 'original_synthesis',
    interpretationStatus: 'structural_only',
  };
}
const tarotSpreads: Readonly<Record<string, string>> = {
  single: '一张焦点牌。',
  three: '过去、现在、未来三张。',
  love: '自己、对方、纽带、挑战、潜能五张。',
  career: '现状、优势、障碍、资源、行动、结果六张。',
  decision: '两选项各有选项、收益、代价三位，共六张。',
  celtic: '现状、交叉、基础、过去、冠顶、未来、自己、环境、希望恐惧、结果十位。',
  chakra: '根、脐、太阳神经丛、心、喉、眉心、冠七个象征位置，不表示生理检测。',
  year: '一月至十二月共十二张月度角色牌。',
  mindBodySpirit: '心智、身体、精神三个象征角色。',
  horseshoe: '过去、现在、隐藏、障碍、环境、建议、结果七位。',
  holyTriangle: '起因、过程、结果三位。',
  universal: '现在、过去影响、未来影响、建议、结果五位。',
  fourElements: '火、水、风、土与整合五位。',
  hexagram: '自己、对方、过去、未来、障碍、支持与中心七位。',
  relationship: '双方各有想法、感受、行动三位，六张组成三组镜像。',
  wealth: '资源、收入、支出、机会、行动五位。',
  problemSolving: '问题、起因、障碍、解法、下一步五位。',
  twelveHouses: '第一宫至第十二宫，角色为占星宫位，不等同十二月份。',
};
const lenormandSpreads: Readonly<Record<string, string>> = {
  single: '一张焦点牌。',
  three: '过去、现在、未来三张。',
  five: '背景、原因、焦点、发展、结果五位。',
  relationship: '自己、对方、联系、挑战、潜能五位。',
  decision: '两选项各有选项、路径、结果三位，共六张。',
  nine: '三乘三网格：列区分过去现在未来，行区分背景、焦点与基础。',
};
for (const [spread, summary] of Object.entries(tarotSpreads))
  add(`cards:tarot.spread.${spread}`, spread, summary);
for (const [spread, summary] of Object.entries(lenormandSpreads))
  add(`cards:lenormand.spread.${spread}`, spread, summary);
for (const deck of ['jiazi_oracle', 'runes']) {
  add(`cards:${deck}.spread.single`, '单牌', '一张象征焦点牌。');
  add(`cards:${deck}.spread.three`, '三牌', '按过去、现在、未来排列三个角色。');
}
const majors = [
  '愚者',
  '魔术师',
  '女祭司',
  '皇后',
  '皇帝',
  '教皇',
  '恋人',
  '战车',
  '力量',
  '隐者',
  '命运之轮',
  '正义',
  '倒吊人',
  '死神',
  '节制',
  '恶魔',
  '高塔',
  '星星',
  '月亮',
  '太阳',
  '审判',
  '世界',
];
for (let id = 1; id <= 78; id++) {
  const minor = id - 23;
  const title =
    majors[id - 1] ??
    `${['权杖', '圣杯', '宝剑', '星币'][Math.floor(minor / 14)]}${(minor % 14) + 1}`;
  add(
    `cards:tarot.card.${id}`,
    title,
    `牌组编号${id}；正逆方向独立保存。象征牌面不构成已观察事实。`,
  );
}
const lenormand = [
  '骑士',
  '三叶草',
  '船',
  '房屋',
  '树',
  '云',
  '蛇',
  '棺木',
  '花束',
  '镰刀',
  '鞭',
  '鸟',
  '孩子',
  '狐狸',
  '熊',
  '星',
  '鹳',
  '狗',
  '塔',
  '花园',
  '山',
  '岔路',
  '鼠',
  '心',
  '戒指',
  '书',
  '信',
  '男人',
  '女人',
  '百合',
  '太阳',
  '月亮',
  '钥匙',
  '鱼',
  '锚',
  '十字架',
];
lenormand.forEach((title, i) =>
  add(
    `cards:lenormand.card.${i + 1}`,
    title,
    '仅正位的结构符号；须保留所选牌阵角色与显式组合连线。',
  ),
);
const stems = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const branches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
for (let i = 0; i < 60; i++)
  add(
    `cards:jiazi_oracle.card.${i + 1}`,
    `${stems[i % 10]}${branches[i % 12]}`,
    '六十干支循环的原创神谕索引，仅正位；没有迁入旧签文或诗诀。',
  );
const runes = [
  'Fehu',
  'Uruz',
  'Thurisaz',
  'Ansuz',
  'Raidho',
  'Kenaz',
  'Gebo',
  'Wunjo',
  'Hagalaz',
  'Nauthiz',
  'Isa',
  'Jera',
  'Eihwaz',
  'Perthro',
  'Algiz',
  'Sowilo',
  'Tiwaz',
  'Berkano',
  'Ehwaz',
  'Mannaz',
  'Laguz',
  'Ingwaz',
  'Dagaz',
  'Othala',
];
runes.forEach((title, i) =>
  add(
    `cards:runes.card.${i + 1}`,
    title,
    'Elder Futhark固定24符文，不加空白符文。现代逆位规则档v1规定7、9、11、12、13、16、22、23号不可逆。',
  ),
);
add(
  'cards:extended.sampling',
  '采样协议v1',
  '从剩余有序牌组移除floor(样本乘剩余数)位置。塔罗与符文随后消耗方向样本，即使禁用逆位也消耗。所有样本须为[0,1)内有限数。',
);
add(
  'cards:extended.topology',
  '象征拓扑',
  '角色、组合与连线仅表述牌阵关系，不是因果证据或独立验证的预测。',
);
add(
  'xiaoliuren:counting',
  '含本位顺数',
  '从大安起月数减一，再从月宫起日数减一，再从日宫起时序减一，分别模六或九。九宫为获准的项目扩展；闰月默认重复名义月数，可显式推进一月。',
  '公版掌诀传统；项目九宫扩展v1',
);
['大安', '留连', '速喜', '赤口', '小吉', '空亡', '病符', '桃花', '天德'].forEach((title, i) =>
  add(`xiaoliuren:palace.${i + 1}`, title, '所声明宫序中的象征宫；末三宫仅属于项目九宫规则档。'),
);
add(
  'jinkoujue:four_positions',
  '独立四位排布',
  '人元由五子元遁至地分；贵神按日干和声明的昼夜规则取贵人顺逆；将神以月将加时顺数至地分。不使用大六壬四课三传。',
  '六壬神课金口诀卷上：贵神起例、五子元遁',
);
for (const role of ['renyuan', 'guishen', 'jiangshen', 'difen'])
  add(
    `jinkoujue:position.${role}`,
    role,
    '保留干或支本属五行阴阳、月支季节旺衰及日旬空亡。人元仅有天干，不附会地支，支空亡返回null。',
  );
add(
  'jinkoujue:useful',
  '阴阳发用',
  '一阳取阳，一阴取阴；二阴二阳或纯阴取将；纯阳取神。',
  '六壬神课金口诀卷上：阴阳次第五用',
);
const motions = {
  wife: '干克方为妻动。',
  official: '神克干为官动。',
  thief: '神克将为贼动。',
  wealth: '将克神为财动。',
  ghost: '方克干为鬼动。',
};
for (const [key, summary] of Object.entries(motions))
  add(`jinkoujue:motion.${key}`, key, summary, '六壬神课金口诀卷上：五动爻诵');
add('jinkoujue:pattern.fuyin', '伏吟结构', '将神与地分同支，仅判定结构，不附加事件断言。');
add('jinkoujue:pattern.fanyin', '反吟结构', '将神与地分相隔六支，仅判定结构，不附加事件断言。');
add('jinkoujue:pattern.four_same_element', '四位同类', '四位五行完全相同，仅返回结构标签。');
add(
  'huangji:cycles',
  '元会运世',
  '以天文年号-67016为元始；元129600年、会10800年、运360年、世30年。值年六十卦档以2012复卦为锚；逐层变爻得运卦、六十年卦及十年卦。',
  '邵雍周期体系；皇极经世书解卷一；明确纪元和值年规则档',
);
add(
  'huangji:date.homology',
  '获准的日期同构扩展v1',
  '日期年界取精确立春。节月均分30格；月经变年卦floor(月序/2)爻；旬纬变月经2乘旬序加月序奇偶爻；日卦变旬纬floor(旬内日序乘6/10)爻；时经变日卦floor(时支序/2)爻。序均从零起；这是项目扩展，不冒称古代逐日表。',
);
for (let mask = 0; mask < 64; mask++)
  add(
    `huangji:hexagram.${mask}`,
    `六爻位掩码${mask}`,
    '最低位为初爻，一为阳；输出保留上下卦以及所采用的周期层级。',
  );
add(
  'wuyun:annual',
  '年运与六气',
  '以大寒起年。干定中运、支定司天，相对之气为在泉。结果为历史象征分类，不是气候测量或临床证据。',
  '黄帝内经素问第六十七、六十八、七十一篇；现代天文边界约定',
);
add(
  'wuyun:central',
  '中运五音',
  '甲己土、乙庚金、丙辛水、丁壬木、戊癸火；阳干太过，阴干不及；配宫商羽角徵五音。',
);
add(
  'wuyun:assimilation',
  '同化标识',
  '中运与司天同为天符，与四正或土支本气同为岁会，两者兼具为太乙天符；中运与在泉同，阳干为同天符，阴干为同岁会。',
);
add(
  'wuyun:boundaries',
  '现代区间口径',
  '六气用精确大寒、春分、小满、大暑、秋分、小雪交界；五运均分实际大寒年为五段。此为明确天文约定，不冒称复原古代固定日刻交司时长。',
);
for (let step = 1; step <= 6; step++)
  add(
    `wuyun:qi.step.${step}`,
    `第${step}气`,
    '主气顺序风木、君火、相火、湿土、燥金、寒水；客气以司天居三、在泉居六。UTC区间含起点不含终点。',
  );
for (let step = 1; step <= 5; step++)
  add(
    `wuyun:movement.step.${step}`,
    `第${step}运`,
    '主运木起，客运从中运起，均循相生；客运太少相间。区间为实际大寒年的等分五段，含起点不含终点。',
  );
export const EXTENDED_DIVINATION_ZH: Readonly<Record<string, RawCanonEntryZh>> = entries;
