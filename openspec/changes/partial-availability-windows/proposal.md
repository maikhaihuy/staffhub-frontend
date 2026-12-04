## Why

QĐ-15 / QĐ-16 / QĐ-38: staff register a whole khung (`x`) **or part of it** (`10-12`), and the plan
shows `Nhật 10-12` when someone works only part of a khung. Backend P2b
(`availability-deadline-and-planned-window`, archived `2dc7e48`) already stores both windows, but the
UI can't create them: Quin's P2-FE test had to make a `10-12` registration through the API, the
planned window is shown nowhere, and the hours footer counts the whole khung (9,5 h instead of
7,5 h). Brief: `staffhub-docs/briefs/P2b-FE-partial-windows.md` (Q1–Q3 decided by Huy 2026-12-04).

## What Changes

- **Staff registration** (`/my-availabilities/[id]`):
  - "Đăng ký" opens a sheet with two choices, **Cả khung** (default) or **Một phần**. "Một phần"
    shows two dropdowns, Vào and Ra, in 30-minute steps inside the khung.
  - A registration reads "cả khung" or `10:00–12:00`. While it is `REGISTERED`, "Thay đổi" opens
    the same sheet, where the staff member can edit the window (`PATCH /availability/:id`) or
    choose "Huỷ đăng ký" (`DELETE`).
  - A fixed line above the week reads "Hạn đăng ký: hết Thứ 7 trước tuần làm".
  - For `REGISTRATION_CLOSED`, `SHIFT_CLOSED` and `BRANCH_NOT_MEMBER` the screen shows the API's
    Vietnamese message. After `REGISTRATION_CLOSED`, every button for that week is disabled.
  - Success toasts are translated into Vietnamese.
- **Manager week screen** (`/rosters`):
  - A chip reads `Tên` or `Tên 10-12`.
  - Clicking the chip opens "Giờ làm" (Cả khung / Một phần + Vào/Ra), which sends
    `PATCH /assignments/:id`; choosing Cả khung sends `null` for both times.
  - Assigning a registrant still sends only `availabilityId`, and the API copies their window.
  - The hours footer uses the planned window when one is set, otherwise the whole khung.
- **Staff `/my-calendars`**: an own shift with a planned window shows `10:00 - 12:00` instead of
  the khung's hours.
- **Branch schedule settings**:
  - The "Cho phép đăng ký rảnh một phần khung" checkbox is removed, along with its schema field and
    default.
  - The app stops sending `allowCustomAvailabilityTime`. This must merge before backend B20 drops
    the field.
- A shared floating-time window picker (`src/components/schedule/time-window-fields.tsx`) is used
  by both sheets. Every time reads and writes through UTC components.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `employee-availability-registration`:
  - whole or partial registration, with change and cancel;
  - the deadline line and the closed-registration state;
  - the `REGISTERED` UI uses "Thay đổi".
- `weekly-schedule-planning`:
  - a chip shows its planned window and can be edited;
  - the hours footer counts planned windows;
  - this depends on `manager-weekly-scheduling` being archived first.
- `staff-schedule-view`: an own shift shows its planned window.
- `branch-schedule-settings`: `allowCustomAvailabilityTime` is no longer shown or sent.

## Impact

- **Code:**
  - `features/availability`: an update hook and Vietnamese toasts.
  - `features/assignment`: `plannedStartTime` / `plannedEndTime` on the schema, and an update hook
    that invalidates the week.
  - `features/weekSchedule`: types, `formatWindow` reused for assignments, `weeklyHours`, the chip
    and the new window dialog.
  - Also touched: `my-availabilities/[id]/*`, `my-calendars/weekly-self-schedule.tsx` and
    `features/branchScheduleConfig/*`.
- **APIs** (all on backend `develop`): `POST/PATCH/DELETE /availability`, `PATCH /assignments/:id`,
  `GET /schedules/weeks/:weekStart`, and `POST/PATCH /branch-schedule-configs`. No backend change is
  needed (see design Decision 3).
- **Order:**
  - Archive after `manager-weekly-scheduling`, because its `weekly-schedule-planning` spec is the
    base for this change's MODIFIED requirements.
  - Merge before backend B20.
