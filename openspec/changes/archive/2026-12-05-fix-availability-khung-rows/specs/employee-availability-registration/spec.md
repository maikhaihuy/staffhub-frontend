## ADDED Requirements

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
