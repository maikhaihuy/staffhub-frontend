# employee-availability-registration Specification

## Purpose

Lets a Staff member register interest in an open sub-shift via the "Đăng ban" screen
(`/my-availabilities/[id]`) by creating a backend `Availability` record — the entity the
Employee role actually has permission to write — rather than an `Assignment`, which the Employee
role cannot create.

## Requirements

### Requirement: Registering interest creates an Availability record, not an Assignment
The "Đăng ban" screen (`/my-availabilities/[id]`) SHALL register an employee's interest in an
open sub-shift by creating an `Availability` record via `POST /availability`, and SHALL remove
that interest via `DELETE /availability/:id`. The screen SHALL NOT call `POST`/`DELETE
/assignments` for this purpose.

#### Scenario: Employee-role account registers for an open sub-shift
- **WHEN** a logged-in user with the Employee role clicks "Register" on an open sub-shift on
  `/my-availabilities/[id]`
- **THEN** the system creates an `Availability` record (`employeeId`, `subShiftId`) via
  `POST /availability` and the request succeeds (no 403), because the Employee role holds
  `create:availability` scoped to `$self`

#### Scenario: Employee-role account unregisters a pending registration
- **WHEN** a logged-in Employee-role user clicks "Unregister" on a sub-shift they previously
  registered for, while its `Availability.status` is `REGISTERED`
- **THEN** the system deletes the `Availability` record via `DELETE /availability/:id`

### Requirement: Availability status drives the registration UI on this screen
The screen SHALL render each of the `Availability.status` values (`REGISTERED`, `ASSIGNED`,
`CANCELLED`) with distinct, deliberate UI, matching them exhaustively (no fallback/unknown state
for a value in the enum).

#### Scenario: Registration pending assignment
- **WHEN** an `Availability` record's `status` is `REGISTERED`
- **THEN** the sub-shift's block shows a "Đã đăng ký, chờ xếp ca" badge and an active Unregister
  action

#### Scenario: Registration already built into a shift
- **WHEN** an `Availability` record's `status` is `ASSIGNED`
- **THEN** the sub-shift's block shows an "Đã được xếp ca" badge and does NOT show an Unregister
  action

#### Scenario: Cancelled registration
- **WHEN** an `Availability` record's `status` is `CANCELLED`
- **THEN** the sub-shift's block shows a plain status badge with no Register/Unregister action

### Requirement: No `Assignment`-specific status values leak into this screen
Because this screen operates on `Availability` records, not `Assignment` records, none of the
`Assignment.status` values (`SCHEDULED`, `IN_PROGRESS`, `COMPLETED`, `ABSENT`) SHALL be read,
displayed, or relied upon anywhere in the "Đăng ban" screen's components.

#### Scenario: Screen renders without referencing Assignment status
- **WHEN** the "Đăng ban" screen renders a sub-shift's registration state
- **THEN** the rendering logic switches only on `AvailabilityStatus` values, and no code path in
  the screen's components imports or checks `assignment.status`

### Requirement: Đăng ký ca shows one row per khung
The "Đăng ký ca" screen (`/my-availabilities/[id]`) SHALL lay out the displayed week with one grid
row per distinct khung found in that week's opened days (a khung being identified by its title,
start time and end time), ordered by start time (then end time, then title). Each row SHALL be
labelled with the khung title and its time range (`HH:mm – HH:mm`, floating wall-clock time). Each
khung's card SHALL be placed only in its own row on its own day — never stretched across other
rows and never placed beside another khung's card — and SHALL show its registration state and
action without repeating the time range. Within a day, khung cards SHALL appear in start-time
order, including in the accessibility tree.

#### Scenario: Evening khung that starts in the afternoon
- **GIVEN** the branch's template is Sáng 08:00–12:00, Trưa 12:00–16:00, Tối 16:00–21:30 and the
  week 14/12 – 20/12 is opened from it
- **WHEN** an employee opens "Đăng ký ca" for that week
- **THEN** the rows are, top to bottom, "Sáng 08:00 – 12:00", "Trưa 12:00 – 16:00",
  "Tối 16:00 – 21:30", and each day shows its Sáng card in the Sáng row, its Trưa card in the Trưa
  row and its Tối card in the Tối row, each card filling the full width of its day column

#### Scenario: Backend returns khung out of order
- **WHEN** a day's sub-shifts arrive in the order Sáng, Tối, Trưa
- **THEN** the cards are still rendered (and read by assistive technology) in the order Sáng,
  Trưa, Tối

#### Scenario: Day not opened
- **WHEN** a day in the displayed week has no opened master shift
- **THEN** that day's cells in every khung row are empty and the rows themselves are unchanged

#### Scenario: Closed day or closed khung
- **WHEN** the Manager closed a whole day (Đóng cửa) or a single khung (Nghỉ)
- **THEN** each affected khung card stays in its own row and shows "Đóng cửa" or "Nghỉ" instead of
  a register action

#### Scenario: No khung opened this week
- **WHEN** no day in the displayed week has been opened
- **THEN** the screen shows the grid with no khung rows' cards (the 3 default period bands are
  shown empty) rather than an error
