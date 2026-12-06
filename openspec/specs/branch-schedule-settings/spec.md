# branch-schedule-settings Specification

## Purpose

The Manager's screen for a branch's scheduling rules — khung limits per employee, partial
availability, and time-window headcount requirements — replacing the `Khung`/`Quy tắc` tabs of
the manager Google Sheet.
## Requirements
### Requirement: Schedule settings page per managed branch
The system SHALL provide a `/schedule-settings` page ("Cấu hình lịch") in the Manager navigation,
shown and rendered only when the user can `update` `branch-schedule-configs` (not `read`, which
Employees also hold). It SHALL show one tab per branch whose id the user's `update` rules on
`branch-schedule-configs` allow — read from the raw rules' `branchId` conditions, an unconditioned
rule meaning every branch — so a Manager sees only branches they manage and Admin sees all.

#### Scenario: Manager of one branch
- **GIVEN** a Manager who manages only NVL
- **WHEN** they open `/schedule-settings`
- **THEN** exactly one tab, NVL, is shown

### Requirement: Branch schedule config can be edited
The page SHALL show and edit the branch's `maxKhungPerDay` (empty = no limit, otherwise an
integer ≥ 1). It SHALL NOT show or send `allowCustomAvailabilityTime` (partial registration is always
allowed). When the branch has no schedule config yet the first save SHALL create it
(`POST /branch-schedule-configs`); later saves SHALL update it (`PATCH /branch-schedule-configs/:id`).

#### Scenario: First save creates the config
- **GIVEN** NVL has no schedule config (`GET /branch-schedule-configs/branch/:id` → 404)
- **WHEN** the Manager sets "Tối đa số khung / người / ngày" to 2 and saves
- **THEN** the app sends `POST /branch-schedule-configs` with `branchId` and `maxKhungPerDay: 2`
  and shows the saved value

#### Scenario: Custom-time setting is gone
- **WHEN** the Manager opens the schedule settings page and saves
- **THEN** no "Cho phép đăng ký rảnh một phần khung" checkbox is shown and the request body has no
  `allowCustomAvailabilityTime`

### Requirement: Coverage requirements can be managed
The page SHALL list the branch's coverage requirements (weekdays, time window, minimum people)
and let the user create, edit and delete them. Weekdays SHALL be picked as chips T2, T3, T4, T5,
T6, T7, CN mapped to `1…6, 0`; times SHALL be entered as `HH:mm` and sent as floating wall-clock
values (`1970-01-01THH:mm:00.000Z`); at least one weekday, start before end and minimum ≥ 1 SHALL
be enforced before submitting.

#### Scenario: Add the Sunday peak rule
- **WHEN** the Manager adds a requirement with CN, 10:00–16:00, 3 người
- **THEN** the app sends `POST /coverage-requirements` with `daysOfWeek: [0]`,
  `startTime: "1970-01-01T10:00:00.000Z"`, `endTime: "1970-01-01T16:00:00.000Z"`,
  `minHeadcount: 3`, and the list shows "CN · 10:00–16:00 · ≥ 3 người"

#### Scenario: Invalid window
- **WHEN** the end time is not after the start time
- **THEN** the form shows an error on the end time and nothing is sent

### Requirement: Invalid max khung shows a Vietnamese message
When "Tối đa số khung / người / ngày" holds a value that is not a whole number of at least 1, pressing
"Lưu" SHALL send nothing, SHALL show a Vietnamese message under the field ("Ít nhất 1" for values
below 1, "Phải là số nguyên" for fractions, "Vui lòng nhập một số" for text that is not a number),
and SHALL mark the field invalid. The browser's own
validation tooltip SHALL NOT be shown. Leaving the field empty stays valid (no limit).

#### Scenario: Zero
- **WHEN** the Admin enters `0` and presses "Lưu"
- **THEN** no request is sent, "Ít nhất 1" appears under the field, and the input has
  `aria-invalid="true"`

#### Scenario: Fraction
- **WHEN** the Admin enters `1.5` and presses "Lưu"
- **THEN** no request is sent and "Phải là số nguyên" appears under the field

#### Scenario: Text that is not a number
- **GIVEN** the branch's limit is 2
- **WHEN** the Admin types `2e` (or `-`) in the field and presses "Lưu"
- **THEN** no request is sent, "Vui lòng nhập một số" appears under the field, and the limit is
  not cleared to "no limit"

