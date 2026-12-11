/** Native major-star systems by the six opposing branch axes, index 0 = Yin/Shen.
 * Index only: no unsourced sixty-system interpretive prose is embedded here.
 */
const AXIS_SYSTEMS: readonly (readonly string[])[] = [
  ['七杀', '天同+天梁', '天府+紫微', '天机+太阴', '天相+武曲', '太阳+巨门', '廉贞', '破军', '贪狼'],
  ['七杀+武曲', '天同', '天府', '天机+巨门', '天梁+太阳', '天相', '太阴', '廉贞+破军', '紫微+贪狼'],
  [
    '七杀',
    '天同',
    '天府+廉贞',
    '天机+天梁',
    '天相+紫微',
    '太阳',
    '太阴',
    '巨门',
    '武曲',
    '破军',
    '贪狼',
  ],
  [
    '七杀+紫微',
    '天同',
    '天府',
    '天机',
    '天梁',
    '天相',
    '太阳',
    '太阴',
    '巨门',
    '廉贞+贪狼',
    '武曲+破军',
  ],
  [
    '七杀',
    '天同+太阴',
    '天府+武曲',
    '天机',
    '天梁',
    '天相+廉贞',
    '太阳',
    '巨门',
    '破军',
    '紫微',
    '贪狼',
  ],
  ['七杀+廉贞', '天同+巨门', '天府', '天机', '天梁', '天相', '太阳+太阴', '武曲+贪狼', '破军+紫微'],
];
const AXES = [
  ['寅', '申'],
  ['卯', '酉'],
  ['辰', '戌'],
  ['巳', '亥'],
  ['午', '子'],
  ['未', '丑'],
] as const;
export const ZHONGZHOU_SIXTY_SYSTEMS = AXIS_SYSTEMS.flatMap((systems, axis) =>
  systems.map((signature, index) => ({
    systemId: `zhongzhou:${axis}:${index}`,
    axis,
    branches: AXES[axis] as readonly string[],
    stars: signature.split('+'),
  })),
);
export function lookupSixtySystem(palaceIndex: number, stars: readonly string[]) {
  return (
    ZHONGZHOU_SIXTY_SYSTEMS.find(
      (system) =>
        system.axis === palaceIndex % 6 &&
        system.stars.length === stars.length &&
        system.stars.every((star) => stars.includes(star)),
    ) ?? null
  );
}
