## Context

See proposal.md for why. Current state (frontend `develop` @ `90e7bed`, backend `develop` @ `f2b1237`):

- `/rosters` = `WeeklyScheduleView`: per-day cards built from per-day `/master-shifts` calls, with
  generate cells and an inline assignment control. No caller of `/schedules/weeks`, no publish or
  close action anywhere.
- `/availabilities` = spec-03 card list of registrations with "Xếp ca".
- `/my-availabilities/[id]` iterates the branch's templates and renders only `subShifts[0]` of each
  day's master shift — written when a template produced one sub-shift per master shift. P2a's
  `openWeek` creates **one master shift per day with every khung as a sub-shift**, so staff only see
  the first khung today.
- Backend week payload (`WeekScheduleResponseDto`): `days[] → subShifts[] → assignments[] +
  availabilities[]`, names included, lists sorted by name, unopened days absent. All times are
  floating wall-clock (`getTime()` to render).
- `GET /employees` is ability-scoped and returns `branches[]` and `terminationDate`.

## Goals / Non-Goals

**Goals:** one data source for the screen (the week payload); every write followed by a refetch of
that one query; the same grid on desktop and phone.

**Non-Goals:** optimistic updates; drag-and-drop; rule warnings (P3); planned partial windows on an
assignment (P2b); showing the deadline to staff (P2b).

## Screen design (for Huy's approval)

### Desktop — Tab Lịch, week Nháp

```
Lịch làm việc                                    [‹] [Tuần này] [›]  07/12 – 13/12   [⚙ Quản lý loại ca]
┌ NVL ┬ Q1 ┐
│     └────┘
[Nháp]  Hạn đăng ký: hết Thứ 7 05/12                                             [ Chốt lịch ]
[ Lịch ] [ Đăng ký ]
┌──────────────┬──────────────────────┬──────────────────────┬──────────────────────┐
│              │ Sáng  08:00–12:00    │ Trưa  12:00–16:00    │ Tối  16:00–21:30     │
├──────────────┼──────────────────────┼──────────────────────┼──────────────────────┤
│ T2 07/12  ⋮  │ (An ✕)          1/2 ⚠│ (Bình ✕)(Chi ✕)  2/2 │                0/2 ⚠ │
│ T3 08/12  ⋮  │                 0/2 ⚠│ …                    │ …                    │
│ T4 09/12  ⋮  │ …                    │ …                    │ …                    │
│ T5 10/12  ⋮  │ …                    │ …                    │ ░░░░░ Nghỉ ░░░░░ ⋮   │
│ CN 13/12  ⋮  │ ░░░░░░░░░░░░░░░░░░░░░░ Đóng cửa ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
└──────────────┴──────────────────────┴──────────────────────┴──────────────────────┘
Giờ trong tuần:  An · 12h   Bình · 8h   Chi · 4h
```
- Click an open cell → picker. `⋮` on a day: Đóng cửa / Mở lại; `⋮` in a cell (hover on desktop,
  always visible on phone): Nghỉ / Mở lại. Counter turns amber with ⚠ when under định mức.
- Today's row has the primary-tinted background used by `WeeklyPeriodGrid`.

### Picker (dialog; bottom drawer on phone)

```
┌ Xếp ca · T2 07/12 · Sáng 08:00–12:00 ──────────┐
│ Đã đăng ký                                       │
│   An              x                  [Xếp]       │
│   Bình            10-12              [Xếp]       │
│ Chưa đăng ký                                     │
│   Chi             Chưa đăng ký       [Xếp]       │
│   Dũng            Đã xếp             (disabled)  │
└──────────────────────────────────────────────────┘
```

### Tab Đăng ký

```
┌──────────┬─────── T2 07/12 ───────┬─────── T3 08/12 ───────┬ … ┬──── CN 13/12 ────┐
│          │ Sáng │ Trưa  │ Tối     │ Sáng │ Trưa │ Tối      │   │ Sáng│Trưa│Tối    │
├──────────┼──────┼───────┼─────────┼──────┼──────┼──────────┼───┼───────────────────┤
│ An       │  x   │       │         │  x   │      │  Nghỉ    │   │     Đóng cửa      │
│ Bình     │10-12 │  x    │         │      │      │  Nghỉ    │   │     Đóng cửa      │
│ Chi      │      │       │         │      │      │  Nghỉ    │   │     Đóng cửa      │
└──────────┴──────┴───────┴─────────┴──────┴──────┴──────────┴───┴───────────────────┘
```

### States

| State | Shows |
|---|---|
| Loading | header + skeleton grid |
| Error | API message + [Thử lại] |
| Chưa mở | chip "Chưa mở", card "Tuần này chưa mở đăng ký." + [Mở đăng ký tuần]; the Lịch / Đăng ký tab bar is hidden (nothing to show in either) |
| Some days missing | chip as computed + small line "Mới mở 5/7 ngày" + [Mở đăng ký tuần] (idempotent) |
| Nháp | [Chốt lịch] |
| Chốt một phần / Đã chốt | amber banner "Lịch đã chốt — thay đổi sẽ hiện ngay cho nhân viên"; [Chốt lịch] only while some day is unpublished |
| No employees (Đăng ký) | "Chi nhánh chưa có nhân viên." |

### Phone (390 px)

```
Lịch làm việc
[‹][Tuần này][›] 07/12–13/12
┌NVL┬Q1┐
[Nháp] Hạn: hết T7 05/12
[ Chốt lịch ]           ← full width
[Lịch][Đăng ký]
┌────────┬─────────────│→ scrolls
│T2 07/12│ Sáng  (An✕) 1/2│ Trưa …
│T3 08/12│ …              │
```
Day / name column sticky (`sticky left-0 bg-background`), grid inside `overflow-x-auto`; cells
min-width ~9rem; page has no horizontal scroll.

## Decisions

1. **New feature slice `src/features/weekSchedule/`** (`types`, `services/weekSchedule.service.ts`,
   `hooks/useWeekScheduleQueries.ts` + `Mutations`), endpoints under `API_ENDPOINTS.SCHEDULES.WEEKS`.
   Close toggles go into the existing `masterShift` / `subShift` services. Assign/unassign reuse
   `assignmentService` but via new hooks that invalidate the week key
   `["weekSchedule", branchId, weekStart]`; writes invalidate the `["weekSchedule"]` prefix plus
   `["assignments"]` and `["masterShifts"]`, so `/my-calendars` and `/my-availabilities` don't show
   stale data in the same session. *Alternative*: compose from `/master-shifts` +
   `/availability` per day like the old view — rejected, the week endpoint exists to avoid that.
2. **Refetch after every write, no optimistic update.** Writes are few and a manager is the only
   writer; correctness (409s, counters, publish state) matters more than latency.
3. **Gate on `generate master-shifts`** for page + nav (what the GET endpoint needs; `update` would
   show a screen whose data call 403s for a role with `update` but not `generate`). **Chốt lịch** is
   shown only with `publish master-shifts`; close toggles with `update` on master/sub-shifts;
   assign/✕ with `create`/`delete` on `assignments`. Branch list = `allowedBranchIds(ability,
   "generate", "master-shifts")`.
4. **Template choice up front**: use the existing `useGetMasterShiftTemplatesByBranch` and count
   `status === "ACTIVE"`; with more than one, show the picker dialog before calling the API instead
   of parsing the 400 text. The API message is still shown if it refuses.
5. **Picker people** = `GET /employees` (already ability-scoped) filtered client-side to the branch
   and not terminated before Monday; registrants come from the khung's `availabilities` (status
   ≠ `CANCELLED`). Same list feeds Đăng ký rows. If a Manager's `/employees` turns out not to cover
   the branch, note it for Ben in the PR (brief's API impact) — don't work around it.
6. **Hours footer** = Σ(khung `endTime − startTime`) per `employeeId` over the week, formatted with
   a Vietnamese decimal comma (`9,5h`). Floating times, so plain UTC-millisecond arithmetic.
7. **URL state** via `useSearchParams` + `router.replace`; `week` normalised to its Monday.
8. **`/availabilities`** becomes a tiny client redirect (`router.replace`) preserving `branchId`;
   folders/components of the old screens are deleted, plus hooks/services that end up unused
   (checked with grep at the end). `WeekNavigator` is still used by `/my-calendars` and
   `/my-shift-history`, so it moves to `src/components/schedule/` instead of being deleted.
9. **Staff registration fix** stays inside `scheduleTable.tsx`: map over `masterShift.subShifts`
   instead of `[0]`, and pass `closed: "day" | "khung" | null` to `AvailabilityItem`, which renders
   "Đóng cửa" / "Nghỉ" and hides actions. The screen keeps its current data source (`/master-shifts`
   now carries `isClosed`).

## Risks / Trade-offs

- [21 columns on Đăng ký are wide] → horizontal scroll with sticky names; day headers grouped; khung
  headers use the short title only.
- [Picker list could be long for a big branch] → registrants first; no search for now (branches have
  ~10–20 staff).
- [Deleting the old roster also removes its summary cards / attendance badges] → those are P4
  (actual hours) territory; accepted by Q1.
- [Two writes racing (double click)] → buttons disabled while a mutation is pending.
- [B15 archive PR #42 adds a requirement naming `/availabilities`' nav gate] → after #42 merges,
  rebase and add a REMOVED/MODIFIED delta for it in this change (task 1.3).

## Migration Plan

Frontend only; ship as one PR. Rollback = revert the PR (old screens come back; backend unchanged).
