## 1. Prep

- [x] 1.1 Confirm against backend `develop`: week DTO fields, `SetClosedDto { isClosed }`, `MasterShift`/`SubShift` responses carry `publishedAt`/`isClosed`, template `status` values
- [x] 1.2 Check with a seeded Manager that `GET /employees` returns the managed branch's staff (if not → note for Ben in the PR, no workaround) — OK: Manager `0900000009` gets both DEV staff
- [x] 1.3 After PR #42 (B15 archive) merges: rebase on `origin/develop` and add a delta for "Availability review and employee pages gate on a write action" (`/availabilities` now redirects, no nav entry); re-run `openspec validate --strict`

## 2. Data layer

- [x] 2.1 `API_ENDPOINTS.SCHEDULES.WEEKS` (`BASE`, `BY_WEEK(weekStart)`, `PUBLISH(weekStart)`), `MASTER_SHIFTS.CLOSED(id)`, `SUB_SHIFTS.CLOSED(id)`
- [x] 2.2 `features/weekSchedule/types` (week / day / khung / assignment / availability) + `publishedAt`/`isClosed` on masterShift & subShift schemas/types
- [x] 2.3 `weekSchedule.service.ts`: `getWeek`, `openWeek`, `publishWeek`; `setClosed` on masterShift and subShift services
- [x] 2.4 Hooks: `useGetWeekSchedule`, `useOpenWeek`, `usePublishWeek`, `useSetDayClosed`, `useSetKhungClosed`, `useAssignToKhung`, `useUnassign` — all invalidate `["week-schedule", branchId, weekStart]`, show the API message on error
- [x] 2.5 Pure helpers (`weekStatus`, `formatWindow` → `x` / `10-12`, `formatDeadline`, `weeklyHours`, `branchStaff(employees, branchId, monday)`)

## 3. Week screen (`/rosters`)

- [x] 3.1 Page shell: gate `generate master-shifts`, branch tabs via `allowedBranchIds`, week navigator, URL state (`branchId`, `week`, `tab`), "Quản lý loại ca" link
- [x] 3.2 Header: status chip, deadline / "Đã hết hạn đăng ký", "Mới mở n/7 ngày", **Mở đăng ký tuần** + template-picker dialog
- [x] 3.3 Loading skeleton, error + "Thử lại", Chưa mở empty state, no-branch state
- [x] 3.4 Tab Lịch grid: day rows × khung columns, chips with ✕, counter with under-headcount highlight, today highlight, closed cells, sticky day column + horizontal scroll
- [x] 3.5 Assignment picker (Dialog; Drawer under `md`): registrants first with `x`/window, then "Chưa đăng ký", already-assigned disabled; `POST /assignments` with `availabilityId` when registered
- [x] 3.6 Day `⋮` Đóng cửa / Mở lại and khung `⋮` Nghỉ / Mở lại; 409 message shown, nothing changes
- [x] 3.7 **Chốt lịch** (only with `publish`) + confirm dialog copy per Q3; published banner
- [x] 3.8 Weekly hours footer
- [x] 3.9 Tab Đăng ký grid: staff rows A→Z × (day × khung), `x` / window / empty, Nghỉ / Đóng cửa, sticky name column, empty-staff state

## 4. Retire old screens and nav

- [x] 4.1 `/availabilities` → redirect to `/rosters?tab=dang-ky` (keep `branchId`); delete its components
- [x] 4.2 Delete `WeeklyScheduleView` and its components under `rosters/`
- [x] 4.3 `routes.ts`: remove "Ca đăng ký" entry; "Lịch làm việc" gates on `generate master-shifts`; update the comment
- [x] 4.4 grep for now-unused hooks/services/components and remove them

## 5. Staff registration

- [x] 5.1 `scheduleTable.tsx`: render every khung of a day's master shift
- [x] 5.2 `AvailabilityItem`: closed khung → "Nghỉ", closed day → "Đóng cửa", no Register/Unregister
- [x] 5.3 (found while testing, Huy approved 2026-12-04) `/my-availabilities` → redirect to the signed-in employee's page (was 404)
- [x] 5.4 (same) week navigation on `/my-availabilities/[id]` (was current week only); Vietnamese heading/intro copy

## 6. Verify

- [x] 6.1 `pnpm exec tsc --noEmit` passes
- [x] 6.2 `pnpm lint` passes
- [x] 6.3 `pnpm build` passes
- [x] 6.4 Manual (QA) on a re-seeded DB, NVL branch, week of next Monday:
  - **Manager NVL** (`0900000009` or the seeded NVL manager): sidebar has "Lịch làm việc", no "Ca đăng ký"; only NVL tab. Week shows "Chưa mở" → **Mở đăng ký tuần** → `POST /schedules/weeks {branchId, weekStart}` 201 → 7 days × 3 khung, "Nháp", deadline line.
  - As two employees register (one whole Sáng Mon, one 10–12): Tab Đăng ký shows `x` and `10-12`; every staff member has a row.
  - Tab Lịch, Mon Sáng → picker lists the two registrants first, others "Chưa đăng ký"; pick → `POST /assignments {employeeId, subShiftId, availabilityId}` 201, counter `1/2`; ✕ → `DELETE /assignments/:id`.
  - Assign someone to Thu Tối, choose Nghỉ → 409 message, unchanged; remove, Nghỉ → `PATCH /sub-shifts/:id/closed {isClosed:true}` 200, grey "Nghỉ"; the employee's `/my-availabilities/…` shows Thu Tối "Nghỉ" and all 3 khung per day. Close Sunday the same way via day `⋮`.
  - **Chốt lịch** → dialog "Chốt lịch tuần 07/12 – 13/12? Nhân viên sẽ thấy lịch ngay." → `POST /schedules/weeks/2026-12-07/publish?branchId=…` 200 → "Đã chốt", banner; the assigned employee sees the shift in `/my-calendars`. Removing them afterwards still works.
  - Hours footer sums whole khung (Sáng 4h + Tối 5,5h = 9,5h).
  - `/availabilities?branchId=…` lands on the Đăng ký tab.
  - **Admin**: every branch tab. **Employee**: no menu entry; `/rosters` shows "Không có quyền truy cập".
  - **390 px**: grids scroll inside their box with the first column pinned; the page doesn't scroll sideways; open / assign / close / publish all reachable.
