## Why

Decision D8 (2026-12-05): staff see their own shifts as soon as the manager assigns them, draft days
included, and cannot change a registration once it is assigned. Backend #73 (B22) and #76 already do
this: `GET /assignments` returns draft assignments with `subShift.masterShift.publishedAt`, and
`PATCH`/`DELETE /availability/:id` answer `409 ALREADY_ASSIGNED`. The UI still shows a draft shift
exactly like a confirmed one, so staff can't tell that it may still change. Backlog B23, brief
`staffhub-docs/briefs/B23-FE-staff-draft-label.md`.

## What Changes

- `/my-calendars`: a shift on an unpublished day (`subShift.masterShift.publishedAt === null`) is shown
  greyed with a dashed border and the label "Nháp – có thể thay đổi". Published shifts are unchanged.
- "Đăng ký ca": an `ASSIGNED` registration on a draft day also shows "Nháp – có thể thay đổi" under
  "Đã được xếp ca". It still has no Thay đổi / Huỷ đăng ký, as today.
- "Đăng ký ca": a `409 ALREADY_ASSIGNED` from a screen that is out of date (the manager assigned the
  employee after the page loaded) shows the API's message, closes the sheet and refetches the
  registrations, so the block switches to "Đã được xếp ca".
- Changing a registration from Một phần back to Cả khung sends one `PATCH /availability/:id` with
  `startTime: null, endTime: null` instead of today's DELETE + POST, so the registration keeps its id.
- Frontend types: `publishedAt: string | null` on `subShift.masterShift` of assignments and
  availabilities; `PATCH /availability` times may be `null`.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `staff-schedule-view`: draft shifts are labelled on `/my-calendars`.
- `employee-availability-registration`: assigned registrations on a draft day show "Nháp"; a stale
  edit refused with `ALREADY_ASSIGNED` refreshes the screen; Một phần → Cả khung is one `PATCH` with
  null times.

## Impact

- Code: `src/app/(dashboard)/my-calendars/weekly-self-schedule.tsx`,
  `src/app/(dashboard)/my-availabilities/[id]/employeeScheduleView/{availability-item,registration-sheet}.tsx`,
  `src/features/availability/{schemas.ts,hooks/useAvailabilityMutations.ts}`,
  `src/features/assignment/schemas.ts`, `src/features/weekSchedule/utils/week.ts` (`isDraftDay`, `DRAFT_LABEL`).
- API: none new. Uses backend #73 (`fde90cd`) and #76 (`8a80e0c`), both on backend `develop`.
  Needs a DEV DB re-seed (from #73) for staff to read draft assignments.
- Release: ship together with or right after backend #73 on each environment, otherwise staff see
  draft shifts without the label.
- Stacked on #58 (archive of the six changes), because the requirements changed here were synced by
  that PR. Merge after #58.
