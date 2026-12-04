## MODIFIED Requirements

### Requirement: Shared weekly period-band grid
The system SHALL provide a reusable weekly schedule grid component that renders the 7 days of a
given week (with dates) against 3 fixed period bands — morning (Sáng), afternoon (Trưa), and
evening (Tối) — and SHALL be used by every schedule-shaped Staff screen (Bản biểu, Đăng ban, and
any future tab such as Bản ký) instead of each screen implementing its own layout. A screen MAY
instead give the grid its own ordered list of rows (each with a label and an optional secondary
label, e.g. a time range); the grid SHALL then render those rows, in the given order, in place of
the 3 period bands, with the same day columns, today highlight and sticky row labels. When no rows
are given, the 3 period bands SHALL be used.

#### Scenario: Rendering a week
- **WHEN** a schedule screen renders the grid for a given week without supplying its own rows
- **THEN** the grid shows all 7 days of that week with their dates, and each day is divided into
  the 3 period bands in a fixed order (morning, afternoon, evening)

#### Scenario: Screen supplies its own rows
- **WHEN** a schedule screen renders the grid with its own rows (e.g. "Sáng · 08:00 – 12:00",
  "Trưa · 12:00 – 16:00", "Tối · 16:00 – 21:30")
- **THEN** the grid shows exactly those rows, in that order, each labelled with its label and
  secondary label, and no period band is shown

#### Scenario: Reused across schedule screens
- **WHEN** Bản biểu, Đăng ban, or any other schedule-shaped screen needs a weekly layout
- **THEN** the screen renders its shift content through the same shared grid component rather than
  a screen-specific layout
