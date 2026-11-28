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

1. **Gate subjects.** `/shifts` → `read` `master-shift-templates`; `/rosters` → `read`
   `master-shifts`. These are the subjects the pages actually call. Alternatives (a new
   `schedules` meta-subject) would need a seed change for no gain.
2. **One page, branch tabs.** `/schedule-settings` reuses the `rosters/page.tsx` pattern
   (`useGetBranches` + shadcn `Tabs`). Branches are filtered client-side with
   `ability.can('read', subject('branch-schedule-configs', { branchId }))`; the backend
   already scopes reads, so this is only to avoid empty tabs. Admin sees all branches.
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
8. **Errors.** 403 → toast "Bạn không có quyền chỉnh chi nhánh này"; 404 on an existing row →
   toast + invalidate the list.

## Risks / Trade-offs

- [Phantom subjects may exist elsewhere] → grep for `'Shift'`, `'Roster'`, `'ShipLog'` and list
  any remaining ones in tasks (fix only `Shift`/`Roster` here; `ShipLog` waits for B1).
- [No tests] → manual checklist in tasks, run with the seeded DEV Manager and Admin.
