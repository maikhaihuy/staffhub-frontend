## Why

On `/rosters` the manager only sees a raw `x/định mức` counter, which is misleading since QĐ-39: Sáng
has định mức 1, but 10–12 needs 2 people. Backend P3 (#72, decision D7) checks the week's rules and
returns warnings; this change shows them where the manager plans, so the draft is fixed before
**Chốt lịch**. Warnings never block. Brief: `staffhub-docs/briefs/P3-FE-schedule-warnings.md`
(Q1–Q3 answered by Huy on 2026-12-05).

## What Changes

- Fetch `GET /schedules/weeks/:weekStart/validation?branchId=` together with the week, and refetch it
  after every change on the week (assign, remove, planned window, Đóng cửa / Nghỉ, open week, publish).
- **Warnings panel** on Tab Lịch: header "N cảnh báo", items grouped by day showing the API `message`
  as is, "Không có cảnh báo" when empty, plus loading and error states. Tapping an item scrolls to the
  khung cell (or to the day row) and flashes it. On desktop it is a right column; on a phone it is a
  collapsible block above the grid.
- **Inline markers** on Tab Lịch:
  - a red border on a khung cell that has a warning with its `subShiftId`;
  - a red chip for a warning with `subShiftId` + `employeeId`;
  - `MAX_KHUNG_PER_DAY` marks every chip of that employee on that day;
  - `UNDER_COVERAGE` adds a line under the day label (e.g. "12:00–16:00").

  Each marker has a tooltip with the message(s) and the same text as an accessible description.
- **Counter** `x/định mức`: red only when the khung has an `UNDER_HEADCOUNT` warning, neutral
  otherwise. The current amber "assigned < required" logic is replaced.
- **Publish dialog**: adds "Còn N cảnh báo đỏ." when N > 0. Publishing is still allowed.
- No hints in the assign picker (Q3).

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `weekly-schedule-planning`: the counter colour now comes from the warnings, and the publish dialog
  shows the warning count. A new requirement covers the warnings panel and the inline markers.

## Impact

- Code: `src/features/weekSchedule/` (types `ScheduleWarning`, service `getValidation`, query hook,
  `utils/warnings.ts` index helpers, new `warnings-panel.tsx`, `roster-grid.tsx` markers,
  `week-screen.tsx` layout, `week-header.tsx` publish dialog); `src/lib/api/endpoints.ts`
  (`VALIDATION`); `src/lib/queryKeys.ts`.
- API: none new. Backend P3 #72 (`dcefbc2`, `e065e70`) is on `develop`. The DEV DB needs a re-seed for
  the QĐ-39 config.
- Permissions: the endpoint needs `generate master-shifts` (branch-scoped), the same ability `/rosters` already filters its branches on. No new gate.
