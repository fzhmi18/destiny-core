export type FactValue = string | number | boolean | null | readonly (string | number)[];
export type LiurenFacts = Readonly<Record<string, FactValue>>;
export type Operand = { readonly field: string } | { readonly value: FactValue };
export type Predicate =
  | {
      readonly op: 'eq' | 'contains' | 'set_equals';
      readonly left: Operand;
      readonly right: Operand;
    }
  | { readonly op: 'all' | 'any'; readonly items: readonly Predicate[] }
  | { readonly op: 'not'; readonly item: Predicate }
  | { readonly op: 'context_required'; readonly reason: string };
export type PredicateResult = {
  readonly status: 'matched' | 'not_matched' | 'context_required';
  readonly fields: readonly string[];
};
const resolve = (operand: Operand, facts: LiurenFacts) =>
  'field' in operand ? facts[operand.field] : operand.value;
const fieldsOf = (...operands: Operand[]) =>
  operands.flatMap((o) => ('field' in o ? [o.field] : []));
function binary(p: Extract<Predicate, { left: Operand }>, facts: LiurenFacts): PredicateResult {
  const a = resolve(p.left, facts);
  const b = resolve(p.right, facts);
  const fields = fieldsOf(p.left, p.right);
  if (a === undefined || b === undefined) return { status: 'context_required', fields };
  let matched = a === b;
  if (p.op === 'contains') matched = Array.isArray(a) && a.includes(b);
  if (p.op === 'set_equals')
    matched =
      Array.isArray(a) &&
      Array.isArray(b) &&
      new Set(a).size === new Set(b).size &&
      a.every((v) => b.includes(v));
  return { status: matched ? 'matched' : 'not_matched', fields };
}
export function evaluatePredicate(p: Predicate, facts: LiurenFacts): PredicateResult {
  if (p.op === 'context_required') return { status: 'context_required', fields: [] };
  if (p.op === 'not') {
    const result = evaluatePredicate(p.item, facts);
    if (result.status === 'context_required') return result;
    return { ...result, status: result.status === 'matched' ? 'not_matched' : 'matched' };
  }
  if ('left' in p) return binary(p, facts);
  const results = p.items.map((item) => evaluatePredicate(item, facts));
  const fields = [...new Set(results.flatMap((r) => r.fields))];
  const decisive = p.op === 'all' ? 'not_matched' : 'matched';
  if (results.some((r) => r.status === decisive)) return { status: decisive, fields };
  if (results.some((r) => r.status === 'context_required'))
    return { status: 'context_required', fields };
  return { status: p.op === 'all' ? 'matched' : 'not_matched', fields };
}
export const field = (name: string): Operand => ({ field: name });
export const value = (v: FactValue): Operand => ({ value: v });
export const eq = (name: string, v: FactValue): Predicate => ({
  op: 'eq',
  left: field(name),
  right: value(v),
});
export const same = (a: string, b: string): Predicate => ({
  op: 'eq',
  left: field(a),
  right: field(b),
});
export const has = (name: string, v: FactValue): Predicate => ({
  op: 'contains',
  left: field(name),
  right: value(v),
});
export const hasField = (name: string, other: string): Predicate => ({
  op: 'contains',
  left: field(name),
  right: field(other),
});
export const setIs = (name: string, v: readonly (number | string)[]): Predicate => ({
  op: 'set_equals',
  left: field(name),
  right: value(v),
});
export const all = (...items: Predicate[]): Predicate => ({ op: 'all', items });
export const any = (...items: Predicate[]): Predicate => ({ op: 'any', items });
