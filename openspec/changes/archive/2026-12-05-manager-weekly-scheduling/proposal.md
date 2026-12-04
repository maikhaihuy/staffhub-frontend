## Why

Backend P2a (`weekly-schedule-lifecycle`) made every shift a draft until its week is published, and
publishing is only possible from Swagger — so staff currently see no assignments at all. Managers
need one screen to run the weekly loop (open week → see registrations → build the roster → Đóng cửa /
Nghỉ → Chốt lịch) so they can stop using the `Lịch kế hoạch` / `Lưu đăng ký` sheets.
Brief: `staffhub-docs/briefs/P2-FE-manager-weekly-scheduling.md` (decisions Q1–Q5, Huy 2026-12-04).

## What Changes

- **BREAKING (UI)** `/rosters` is rebuilt as the **week screen** for Admin/Manager: branch tabs
  (managed branches only), week navigator, week status chip (Chưa mở / Nháp / Chốt một phần /
  Đã chốt), registration deadline, and two tabs:
  - **Đăng ký** — read-only grid, all active staff of the branch × (day × khung), cells `x` /
    `10-12` / empty, "Nghỉ" / "Đóng cửa" for closed khung/day.
  - **Lịch** — day rows × khung columns; chips of assigned names, `x/định mức` counter; click a
    cell → picker (registered first, then "Chưa đăng ký"); ✕ on a chip removes; per-employee
    weekly hours footer.
- **Mở đăng ký tuần** (`POST /schedules/weeks`), with a template picker when the branch has
  several active templates.
- **Đóng cửa / Nghỉ** toggles on a day / khung (`PATCH /master-shifts/:id/closed`,
  `PATCH /sub-shifts/:id/closed`); API 409 messages shown as-is.
- **Chốt lịch** with a confirm dialog (`POST /schedules/weeks/:weekStart/publish`); warning banner
  on published days.
- `/availabilities` becomes a redirect to `/rosters?tab=dang-ky`; its nav entry is removed (one
  menu entry "Lịch làm việc"). The spec-03 card list and the old `WeeklyScheduleView` (per-day
  cards, generate cells, inline assignment control) are deleted.
- `/rosters` page and nav gate move from `update` to `generate` on `master-shifts` — the
  permission the week endpoints themselves require.
- Staff registration (`/my-availabilities/[id]`): shows **every** khung of a day (today it only
  renders the first sub-shift of each day, which hides Trưa/Tối on P2a weeks), and shows closed
  day / khung as "Đóng cửa" / "Nghỉ", not selectable. Found while testing (Huy approved): the
  "Đăng ký ca" menu entry 404'd and the page showed only the current week — now it redirects to the
  employee's own page and has week navigation.

## Capabilities

### New Capabilities
- `weekly-schedule-planning`: the manager week screen — open week, registration grid, roster
  grid with assign/unassign, close toggles, publish, hours footer, phone layout.

### Modified Capabilities
- `roster-calendar`: all requirements removed — replaced by `weekly-schedule-planning`.
- `manager-availability-scheduling`: both requirements removed — the card list is replaced by the
  Đăng ký tab and the Lịch picker; `/availabilities` redirects.
- `page-level-authorization`: `/rosters` gates on `generate` on `master-shifts`.
- `employee-availability-registration`: every khung of a day is shown; closed day/khung are
  shown and not selectable.

## Impact

- New `src/features/weekSchedule/` (types, service, hooks); `API_ENDPOINTS.SCHEDULES.WEEKS`;
  `MasterShift` / `SubShift` types gain `publishedAt` / `isClosed`; new `closed` service calls.
- `src/app/(dashboard)/rosters/*` rewritten; `src/app/(dashboard)/availabilities/*` replaced by a
  redirect; `src/constants/routes.ts`; `my-availabilities/[id]/employeeScheduleView/*`.
- APIs used (all merged in backend `develop`): `POST/GET /schedules/weeks…`, `POST …/publish`,
  `PATCH /master-shifts/:id/closed`, `PATCH /sub-shifts/:id/closed`, `POST/DELETE /assignments`,
  `GET /employees`, `GET /branches`, `GET /master-shift-templates`. No backend change needed.
