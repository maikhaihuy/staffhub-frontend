# Proposal

## Why

The backend now stores the branch staffing rules the manager's Google Sheets encode
(`add-branch-staffing-requirements`): minimum headcount per khung (`requiredHeadcount`),
time-window coverage requirements (e.g. Sunday 10:00–16:00 ≥ 3), `maxKhungPerDay`, and an
employee `terminationDate`. None of it can be set from the web app yet. Separately, Managers
cannot open the shift-template screen (`/shifts`) or the roster screen (`/rosters`) at all:
both nav entries and page guards check the phantom subjects `Shift` / `Roster`, which no role
is granted, so only Admin (`manage`/`all`) gets in. This is P1-FE of the Manager sheet-parity
plan (`staffhub-docs/plans/2026-11-28-manager-parity-proposals.md`).

## What Changes

- **Fix page/nav gates**: `/shifts` and `/shifts/[id]` gate on `read` `master-shift-templates`;
  `/rosters` gates on `read` `master-shifts`. (Backlog B9.)
- **New Manager page `/schedule-settings` ("Cấu hình lịch")**, one tab per branch the caller can
  manage:
  - *Cấu hình chung*: `maxKhungPerDay` ("Tối đa số khung / người / ngày") and
    `allowCustomAvailabilityTime` ("Cho phép đăng ký rảnh một phần, vd 10-12"); creates the
    branch's schedule config on first save.
  - *Định mức theo khoảng giờ*: list, add, edit, delete coverage requirements (weekday chips
    T2…CN, start/end time, minimum people).
  - A link to the branch's shift templates on `/shifts`.
- **Sub shift template form**: new "Định mức (tối thiểu)" field (`requiredHeadcount`) next to the
  existing ceiling, relabelled "Tối đa (tuỳ chọn)"; client check `định mức ≤ tối đa`; the
  template's khung list/timeline shows the định mức.
- **Employee form**: new "Ngày nghỉ việc" date field (clearable); the employee list marks
  employees whose termination date has passed.
- New `coverageRequirement` and `branchScheduleConfig` feature slices (types, zod schemas,
  services, React Query hooks), following the existing slice pattern.

## Capabilities

### New Capabilities
- `branch-schedule-settings`: the Manager screen for a branch's scheduling configuration and
  coverage requirements.

### Modified Capabilities
- `sub-shift-template`: sub shift templates carry an editable minimum headcount.
- `employee-management`: the employee form edits `terminationDate`; the list shows who has left.
- `page-level-authorization`: `/shifts` and `/rosters` gate on real backend subjects.

## Impact

- New: `src/app/(dashboard)/schedule-settings/`, `src/features/coverageRequirement/`,
  `src/features/branchScheduleConfig/`.
- Changed: `src/constants/routes.ts`, `src/lib/api/endpoints.ts`, `src/lib/queryKeys.ts`,
  `src/app/(dashboard)/shifts/**`, `src/app/(dashboard)/rosters/page.tsx`,
  `src/features/subShiftTemplate/**`, `src/features/employee/**`.
- Depends on backend `add-branch-staffing-requirements` and `scope-manager-writes-to-managed-branches`
  (both merged into `develop` on 2026-11-28). No backend change.
