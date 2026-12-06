# weekly-schedule-planning Specification

## Purpose

Gives Admins and Managers one week screen per branch to run the weekly scheduling loop: open the
week for registration, see who registered, build the roster, close days or khung, and publish it to
staff.
## Requirements
### Requirement: Week screen shell at `/rosters`
The system SHALL render the week screen at `/rosters` with one tab per branch the user may plan
(every branch for Admin; only branches where the user holds `generate` on `master-shifts` for a
Manager), a Monday–Sunday week navigator (previous / "Tuần này" / next, showing `dd/MM – dd/MM`), a
link "Quản lý loại ca" to `/shifts?branchId=…`, and two content tabs **Lịch** (default) and
**Đăng ký**. Branch, week and tab SHALL be kept in the URL (`branchId`, `week=YYYY-MM-DD` Monday,
`tab=lich|dang-ky`) so a reload or shared link opens the same view. Data SHALL come from
`GET /schedules/weeks/:weekStart?branchId=` only for the selected branch and week.

#### Scenario: Manager of one branch
- **WHEN** a Manager who manages only NVL opens `/rosters`
- **THEN** only the NVL tab is shown, the current week is selected and the Lịch tab is active

#### Scenario: Deep link
- **WHEN** a user opens `/rosters?branchId=40&week=2026-12-07&tab=dang-ky`
- **THEN** branch 40, week 07/12 – 13/12 and the Đăng ký tab are shown

#### Scenario: Loading, error and no branch
- **WHEN** the week is loading **THEN** a skeleton grid is shown
- **WHEN** the week request fails **THEN** the API's Vietnamese message is shown with a "Thử lại" button
- **WHEN** the user plans no branch **THEN** "Bạn chưa được gán chi nhánh nào." is shown

### Requirement: Week status, deadline and opening the week
The header SHALL show a status chip derived from the week's days: **Chưa mở** (no day), **Nháp**
(days present, none published), **Chốt một phần** (some days published, or fewer than 7 days
opened while some are published), **Đã chốt** (all 7 days published). When at least one day exists
it SHALL show the registration deadline (`registrationDeadline`, floating wall-clock) as
"Hạn đăng ký: <Thứ> dd/MM HH:mm" — or "hết <Thứ> dd/MM" of the previous day when the time is
00:00 (the backend default is Monday 00:00 minus 24 h = Sunday 00:00 = "hết Thứ 7") — and "Đã hết
hạn đăng ký" when `registrationClosed` is true. When fewer than 7 days exist it SHALL offer **Mở đăng
ký tuần**, which calls `POST /schedules/weeks { branchId, weekStart }`; when the branch has more
than one active master-shift template it SHALL first ask the user to pick one and send
`masterShiftTemplateId`.

#### Scenario: Open an unopened week
- **GIVEN** week 07/12 of NVL has no day
- **WHEN** the manager sees the week
- **THEN** the chip reads "Chưa mở", the grid area shows an empty state with **Mở đăng ký tuần**
- **WHEN** they click it
- **THEN** the week reloads with 7 days × the template's khung, chip "Nháp" and the deadline line

#### Scenario: Several active templates
- **GIVEN** NVL has two active templates
- **WHEN** the manager clicks **Mở đăng ký tuần**
- **THEN** a dialog lists both templates and the week opens from the chosen one

#### Scenario: API refuses
- **WHEN** the open call answers 400 (e.g. "Chi nhánh chưa có mẫu ca đang hoạt động")
- **THEN** the message is shown as an error toast and nothing else changes

### Requirement: Đăng ký tab shows registrations per employee
The Đăng ký tab SHALL be read-only and render one row per active employee of the branch (assigned
to the branch, no `terminationDate` before the week's Monday), sorted A→Z, including people with no
registration, and one column per (day × khung) grouped under day headers. A cell SHALL show `x`
when the employee has a non-cancelled availability for the whole khung, `HH:mm-HH:mm` (hours
without `:00`, e.g. `10-12`) for a custom window, and be empty otherwise. Closed khung columns SHALL
read "Nghỉ" and closed days "Đóng cửa", greyed.

#### Scenario: Whole khung and custom window
- **GIVEN** An registered Mon Sáng whole and Bình registered Mon Sáng 10:00–12:00
- **WHEN** the manager opens Đăng ký
- **THEN** An's row shows `x` and Bình's row shows `10-12` under Mon › Sáng

#### Scenario: Nobody registered
- **GIVEN** Chi registered nothing this week
- **THEN** Chi still has a row, all cells empty

### Requirement: Lịch tab shows the roster grid with headcount counters
The Lịch tab SHALL render one row per day (`<Thứ> dd/MM`, today highlighted) and one column per
khung (title + `HH:mm–HH:mm`). Each open cell SHALL list the assigned employees as chips and a
counter `assigned/requiredHeadcount` (just the count when `requiredHeadcount` is null), highlighted
when assigned < required. Closed khung cells SHALL read "Nghỉ" and closed days "Đóng cửa", greyed and
not clickable. Days not opened SHALL not be rendered.

#### Scenario: Under headcount
- **GIVEN** Mon Sáng has required headcount 2 and An assigned
- **THEN** the cell shows An's chip and `1/2` in the warning colour

### Requirement: Assigning and unassigning from the Lịch tab
Clicking an open cell SHALL open a picker for that day/khung listing first the employees with a
non-cancelled availability for it (with `x` or the window), then the branch's other active
employees labelled "Chưa đăng ký"; people already assigned to that khung are shown as assigned and
not selectable. Picking a person SHALL call `POST /assignments { employeeId, subShiftId,
availabilityId? }` (passing the availability id when they registered) and refresh the week. The ✕ on
a chip SHALL call `DELETE /assignments/:id` and refresh. Any API error (409 etc.) SHALL be shown as
the API's Vietnamese message.

#### Scenario: Assign a registered person
- **GIVEN** An (`x`) and Bình (`10-12`) registered Mon Sáng
- **WHEN** the manager clicks Mon Sáng
- **THEN** An and Bình are listed first with `x` / `10-12`, then other NVL staff marked "Chưa đăng ký"
- **WHEN** they pick An
- **THEN** `POST /assignments` is sent with An's `availabilityId`, the chip appears and the counter reads `1/2`

#### Scenario: Remove an assignment
- **WHEN** the manager clicks ✕ on An's chip
- **THEN** `DELETE /assignments/:id` is sent and the chip disappears

### Requirement: Closing a day or a khung
Each day row SHALL offer **Đóng cửa** / **Mở lại** and each khung cell **Nghỉ** / **Mở lại**,
calling `PATCH /master-shifts/:id/closed` or `PATCH /sub-shifts/:id/closed { isClosed }`. On 409
the API message SHALL be shown and the view SHALL stay unchanged.

#### Scenario: Close a staffed khung
- **GIVEN** Chi is assigned to Thu Tối
- **WHEN** the manager chooses Nghỉ on Thu Tối
- **THEN** the "Khung đã có người, …" message is shown and the cell is unchanged
- **WHEN** they remove Chi and choose Nghỉ again
- **THEN** the cell turns grey "Nghỉ" and can no longer be clicked to assign

### Requirement: Publishing the week
When at least one opened day is unpublished and the user holds `publish` on `master-shifts`, the
header SHALL show **Chốt lịch**. It SHALL open a confirm dialog "Chốt lịch tuần dd/MM – dd/MM? Nhân
viên sẽ thấy lịch ngay." and on confirm call `POST /schedules/weeks/:weekStart/publish?branchId=` and
refresh. When any shown day is published, the Lịch tab SHALL show the banner "Lịch đã chốt — thay
đổi sẽ hiện ngay cho nhân viên"; edits are not blocked.

#### Scenario: Publish
- **WHEN** the manager clicks **Chốt lịch** and confirms
- **THEN** the chip becomes "Đã chốt", the button disappears and the banner is shown

#### Scenario: Cancel
- **WHEN** they press "Huỷ" in the dialog **THEN** no request is sent

### Requirement: Weekly hours per employee
The Lịch tab SHALL show, under the grid, every employee assigned at least once that week with the
sum over their assignments of the planned window's duration when set, otherwise the full khung's
duration (e.g. `An · 12h`), sorted by hours descending.

#### Scenario: Two khung
- **GIVEN** An is assigned Mon Sáng (8–12) and Tue Tối (16–21:30)
- **THEN** the footer shows `An · 9,5h`

#### Scenario: Planned window counts
- **GIVEN** Bình is assigned Mon Sáng with planned `10-12` and Mon Tối (16–21:30) whole
- **THEN** the footer shows `Bình · 7,5h`

### Requirement: Phone layout
At narrow widths (≈390 px) both grids SHALL scroll horizontally inside their own container with the
first column (day / employee name) sticky, the page itself SHALL NOT scroll horizontally, and every
action (open, assign, close, publish) SHALL remain reachable.

#### Scenario: 390 px
- **WHEN** the manager uses the Lịch tab at 390 px width
- **THEN** the grid scrolls sideways with the day column pinned and the header actions wrap above it

### Requirement: Planned window on an assignment
A chip on the Lịch tab SHALL read `Tên` for a whole-khung assignment and `Tên 10-12` (hours without
`:00`, `10:30` otherwise) when `plannedStartTime/plannedEndTime` are set. With `update` on
`assignments`, clicking the chip's name SHALL open "Giờ làm" (Cả khung / Một phần with Vào / Ra in
30-minute steps inside the khung, and the person's registration window if any); saving SHALL call
`PATCH /assignments/:id` with both planned times, or `null` for both for Cả khung, and refresh the
week. Assigning a registrant SHALL keep sending only `availabilityId` (the API copies the window).

#### Scenario: Registrant's window is carried over
- **GIVEN** Bình registered Mon Sáng `10-12`
- **WHEN** the manager assigns him from the picker
- **THEN** the chip reads `Bình 10-12`

#### Scenario: Set and clear a window by hand
- **GIVEN** An registered Sun Sáng `x` and is assigned
- **WHEN** the manager opens An's chip, picks Một phần 10:00–12:00 and saves
- **THEN** `PATCH /assignments/:id` is sent with the two times and the chip reads `An 10-12`
- **WHEN** they reopen it, pick Cả khung and save
- **THEN** `PATCH` is sent with `plannedStartTime: null, plannedEndTime: null` and the chip reads `An`

