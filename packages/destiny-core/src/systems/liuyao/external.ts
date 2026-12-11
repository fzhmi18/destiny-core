import { getBranchMeta, getWuxingInteraction, type Wuxing } from '../../primitives/index.js';
import { mod } from './casting.js';
import { GRAVE, seasonalStrength, branchesClash, branchesCombine } from './rules.js';
function classifyVoid(
  isVoid: boolean,
  moving: boolean,
  strong: boolean,
  trueVoid: boolean,
  daySupported: boolean,
) {
  if (!isVoid) return 'not_void';
  if (moving) return 'moving_void';
  if (strong) return 'prosperous_void';
  if (daySupported) return 'false_void';
  return trueVoid ? 'true_void' : 'false_void';
}
function permissionState(
  broken: boolean,
  voidState: string,
  dayClash: boolean,
  strong: boolean,
  combined: boolean,
  moving: boolean,
) {
  if (broken && moving) return 'CONDITIONAL';
  if (broken || voidState === 'true_void' || (dayClash && !strong)) return 'BLOCKED';
  if (combined && moving) return 'CONDITIONAL';
  return 'ACTIVE';
}
export function externalState(
  branch: number,
  element: Wuxing,
  moving: boolean,
  month: number,
  day: number,
  voids: readonly number[],
) {
  const strength = seasonalStrength(element, month),
    strong = strength === 'wang' || strength === 'xiang';
  const monthBroken = branchesClash(branch, month),
    dayClash = branchesClash(branch, day),
    dayCombined = branchesCombine(branch, day);
  const seasonalTrueElement = (['earth', 'metal', 'wood', 'fire'] as const)[
    Math.floor(mod(month - 2, 12) / 3)
  ];
  const dayRelationship = getWuxingInteraction(getBranchMeta(day).wuxing, element);
  const daySupported = ['same', 'generates'].includes(dayRelationship);
  const voidState = classifyVoid(
    voids.includes(branch),
    moving,
    strong,
    monthBroken || element === seasonalTrueElement,
    daySupported,
  );
  const state = permissionState(monthBroken, voidState, dayClash, strong, dayCombined, moving);
  return {
    strength,
    monthBroken,
    dayBroken: dayClash && !strong && !moving,
    hiddenMoving: !moving && dayClash && strong,
    dayScattered: moving && dayClash && !strong,
    dayCombined,
    dayRaised: !moving && dayCombined,
    voidState,
    inGrave: day === GRAVE[element],
    state,
  } as const;
}
