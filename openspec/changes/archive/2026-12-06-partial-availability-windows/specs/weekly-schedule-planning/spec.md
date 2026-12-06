## ADDED Requirements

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

## MODIFIED Requirements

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
