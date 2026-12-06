## MODIFIED Requirements

### Requirement: Lịch tab shows the roster grid with headcount counters
The Lịch tab SHALL render one row per day (`<Thứ> dd/MM`, today highlighted) and one column per
khung (title + `HH:mm–HH:mm`). Each open cell SHALL list the assigned employees as chips and a
counter `assigned/requiredHeadcount` (just the count when `requiredHeadcount` is null). The counter
SHALL be shown in the warning colour (red) only when the week's validation has an `UNDER_HEADCOUNT`
warning for that khung, and neutral otherwise; it SHALL NOT be coloured from its own numbers. Closed
khung cells SHALL read "Nghỉ" and closed days "Đóng cửa", greyed and not clickable. Days not opened
SHALL not be rendered.

#### Scenario: Under headcount
- **GIVEN** Mon Sáng has định mức 2 and only An is assigned, and the validation returns
  `UNDER_HEADCOUNT` for Mon Sáng
- **THEN** the cell shows An's chip and `1/2` in red

#### Scenario: Counter met but peak window short
- **GIVEN** Mon Sáng has định mức 1 with An assigned, and the branch requires 2 people 10:00–12:00
- **THEN** the counter `1/1` is neutral, and the day row carries the `UNDER_COVERAGE` marker

### Requirement: Publishing the week
When at least one opened day is unpublished and the user holds `publish` on `master-shifts`, the
header SHALL show **Chốt lịch**. It SHALL open a confirm dialog "Chốt lịch tuần dd/MM – dd/MM? Nhân
viên sẽ thấy lịch ngay." and on confirm call `POST /schedules/weeks/:weekStart/publish?branchId=` and
refresh. When the week's validation has N > 0 warnings, the dialog SHALL also say "Còn N cảnh báo
đỏ." and SHALL still allow publishing. When any shown day is published, the Lịch tab SHALL show the
banner "Lịch đã chốt — thay đổi sẽ hiện ngay cho nhân viên"; edits are not blocked.

#### Scenario: Publish
- **WHEN** the manager clicks **Chốt lịch** and confirms
- **THEN** the chip becomes "Đã chốt", the button disappears and the banner is shown

#### Scenario: Publish with warnings left
- **GIVEN** the week has 2 warnings
- **WHEN** the manager clicks **Chốt lịch**
- **THEN** the dialog shows "Còn 2 cảnh báo đỏ.", and confirming publishes the week

#### Scenario: Cancel
- **WHEN** they press "Huỷ" in the dialog **THEN** no request is sent

## ADDED Requirements

### Requirement: Rule warnings on the Lịch tab
The week screen SHALL fetch `GET /schedules/weeks/:weekStart/validation?branchId=` for the shown
branch and week, and SHALL refetch it after every change made on the week screen (open week, assign,
unassign, planned window, Đóng cửa / Nghỉ, publish). The Lịch tab SHALL show a warnings panel whose
header reads "N cảnh báo" ("Không có cảnh báo" when empty). The panel SHALL list the warnings grouped by
day (`<Thứ> dd/MM`), each item showing the API `message` unchanged, in the API's order. It SHALL show a
loading state while fetching, and on a failed fetch "Không tải được cảnh báo." with **Thử lại**,
without hiding the grid. On widths ≥ 1024 px the panel SHALL be a column to the right of the grid. On
narrower widths it SHALL be a block above the grid, collapsed by default, with its header (count
included) always visible.

Activating an item SHALL scroll the grid to the warning's khung cell (`subShiftId`), or to its day row
when there is no `subShiftId`, and briefly highlight it.

Inline markers SHALL be shown on the grid, each with a tooltip and an accessible description holding
the warning message(s):
- a khung cell SHALL get a red border when a warning has its `subShiftId`;
- an employee chip SHALL be red when a warning has its `subShiftId` and the chip's `employeeId`;
- a `MAX_KHUNG_PER_DAY` warning SHALL mark every chip of that employee on that date;
- an `UNDER_COVERAGE` warning SHALL add the line `HH:mm–HH:mm` (from `from`/`to`) in red under the
  day label.

Warnings never disable an action.

#### Scenario: Peak window short, then fixed
- **GIVEN** NVL week 07/12 is open and Mon Sáng has only An
- **THEN** the panel header reads "1 cảnh báo", the item shows the API message (e.g. "Thiếu người giờ
  cao điểm: T2 07/12 10:00–12:00 có 1/2"), and the Mon row shows "10:00–12:00" in red
- **WHEN** the manager assigns Chi `10-12` to Mon Sáng
- **THEN** without reloading, the item and the Mon marker disappear and the header reads "Không có
  cảnh báo"

#### Scenario: Not registered
- **WHEN** the manager assigns Em, who did not register, to Tue Trưa
- **THEN** the Tue Trưa cell has a red border, Em's chip is red, and the panel lists the
  `NOT_REGISTERED` message

#### Scenario: Too many khung in a day
- **WHEN** An is assigned to Wed Sáng, Trưa and Tối with a limit of 2
- **THEN** all three of An's Wed chips are red and the panel lists one item

#### Scenario: Closing a khung clears its warnings
- **GIVEN** Tue Tối has a warning and no one assigned
- **WHEN** the manager sets Tue Tối to Nghỉ
- **THEN** its warning and marker disappear

#### Scenario: Jump to the cell
- **WHEN** the manager activates the Tue Trưa item at 390 px
- **THEN** the grid scrolls so the Tue Trưa cell is visible and the cell is highlighted briefly

#### Scenario: Validation fails to load
- **WHEN** the validation request fails
- **THEN** the panel shows "Không tải được cảnh báo." with **Thử lại**, the grid works as usual and no
  markers are shown
