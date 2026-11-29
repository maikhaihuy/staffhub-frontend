# Design

## Context

Backend endpoints already exist and are branch-scoped for Managers (B14):
`/branch-schedule-configs` (POST, GET, GET `branch/:branchId`, GET/PATCH/DELETE `:id`) and
`/coverage-requirements` (CRUD, filter by `branchId`). Sub shift templates and employees already
accept `requiredHeadcount` / `terminationDate`. The frontend has a feature-slice pattern
(`types` → `schemas` → `services` → `hooks` → `components`), `useAbility()` / `RequireAbility`,
and the sidebar filters items by `requiredPermission`. There is no test runner; verification is
`tsc`, `lint` and a manual pass with a seeded Manager.

## Goals / Non-Goals

**Goals:** a Manager can set every P1 staffing rule for their own branches from the web app, and
can reach `/shifts` and `/rosters`.

**Non-Goals:** weekly schedule generation, coverage validation, warnings (P2/P3); weekday-specific
templates (decision: one template per branch, every day); editing the branch itself (still
Admin-only); employee "đã nghỉ" filtering in assignment pickers (P3).

## Decisions

1. **Gate subjects and action.** `/shifts` → `update` `master-shift-templates`; `/rosters` →
   `update` `master-shifts`; `/schedule-settings` → `update` `branch-schedule-configs`. These are
   the subjects the pages actually call. The action is `update`, not `read`, because the seed
   grants Employee `read` on every scheduling subject (found while applying), so `read` would show
   Manager screens to Staff. A new `schedules` meta-subject would need a seed change for no gain.
2. **One page, branch tabs.** `/schedule-settings` reuses the `rosters/page.tsx` pattern
   (`useGetBranches` + shadcn `Tabs`). Branches are filtered client-side by
   `allowedBranchIds(ability, 'update', 'branch-schedule-configs')` (`src/lib/casl/branchScope.ts`),
   which reads `branchId` / `branchId.in` from the raw rules (`ability.rulesFor`). Instance checks
   (`ability.can(action, subject(type, row))`) are not usable: `/me/abilities` sends Prisma-style
   `{ in: [...] }` conditions that a Mongo ability cannot evaluate. The backend still enforces the
   real scope. Admin's unconditioned rule means all branches. The same helper decides which
   create/edit/delete buttons show.
3. **Config upsert in the UI.** `GET /branch-schedule-configs/branch/:id` 404 is treated as
   "no config yet" (query returns `null`, not an error toast); save does POST when `null`,
   PATCH otherwise. No backend upsert endpoint needed.
4. **Time handling.** Coverage start/end use the floating wall-clock convention: send
   `getTimeFromString("HH:mm")` (→ `1970-01-01THH:mm:00.000Z`), render with `getUTCHours()`
   formatting. Never `toLocaleTimeString`.
5. **Weekday chips.** Display order T2…T7, CN; values `1…6, 0` (JS `getDay()`), stored sorted.
6. **Termination date.** `<input type="date">` → `YYYY-MM-DD` string via `toDateOnlyString`;
   empty on edit → `null`, empty on create → omitted. "Đã nghỉ" badge when
   `terminationDate <= today` compared as date-only strings (avoids timezone shifts).
7. **Client validation mirrors server.** zod refinements: `requiredHeadcount ≤ maxAssignments`,
   `endTime > startTime`, `daysOfWeek.length ≥ 1`, `minHeadcount ≥ 1`, `maxKhungPerDay ≥ 1 | null`.
   Server `FieldValidationException` errors are mapped onto form fields with the existing helper.
8. **Errors.** 400 field errors land on the form (existing `useAppMutation` `form` option); 403/404
   show the backend message as a toast (existing behaviour). Buttons are hidden for branches the
   user cannot write, so 403 is not expected in normal use.

## Risks / Trade-offs

- [Phantom subjects may exist elsewhere] → grep for `'Shift'`, `'Roster'`, `'ShipLog'` and list
  any remaining ones in tasks (fix only `Shift`/`Roster` here; `ShipLog` waits for B1).
- [No tests] → manual checklist in tasks, run with the seeded DEV Manager and Admin.
