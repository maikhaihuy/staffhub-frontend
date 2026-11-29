import { AppAbility } from "./ability";

/**
 * Which branch ids the user may `action` on `subject`, read from the raw CASL
 * rules. Returns `null` when some rule is unconditioned (e.g. Admin's
 * manage/all) - i.e. every branch.
 *
 * Needed because `/me/abilities` sends Prisma-style conditions
 * (`{ branchId: { in: [1, 2] } }`), which a Mongo ability can't evaluate
 * (`in` vs `$in`), so `ability.can(action, subject(type, row))` is not
 * reliable client-side. The backend still enforces the real scope.
 */
export function allowedBranchIds(
  ability: AppAbility,
  action: string,
  subject: string
): number[] | null {
  const ids = new Set<number>();
  for (const rule of ability.rulesFor(action, subject)) {
    if (rule.inverted) continue;
    const conditions = rule.conditions as Record<string, unknown> | undefined;
    if (!conditions || Object.keys(conditions).length === 0) return null;
    collectBranchIds(conditions, ids);
  }
  return [...ids];
}

/**
 * Adds every id from a `branchId` key found anywhere in `node`. Conditions can
 * nest it, e.g. employees' `{ employeeBranches: { some: { branchId: {...} } } }`.
 */
function collectBranchIds(node: unknown, ids: Set<number>): void {
  if (!node || typeof node !== "object") return;
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    if (key === "branchId") {
      if (typeof value === "number") ids.add(value);
      else if (value && typeof value === "object") {
        const list = (value as { in?: unknown; $in?: unknown }).in ??
          (value as { $in?: unknown }).$in;
        if (Array.isArray(list)) list.forEach((id) => typeof id === "number" && ids.add(id));
      }
    } else {
      collectBranchIds(value, ids);
    }
  }
}
