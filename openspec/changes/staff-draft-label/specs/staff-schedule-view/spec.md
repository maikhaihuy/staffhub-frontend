## ADDED Requirements

### Requirement: Draft shifts are labelled
On `/my-calendars`, a shift whose day is not published yet (`subShift.masterShift.publishedAt` is
`null`) SHALL be shown greyed, with a dashed border and the line "Nháp – có thể thay đổi" in the
block. A shift on a published day SHALL look as before, with no label. The label is text, so the
state is not told by colour alone.

#### Scenario: Assigned on a draft day
- **GIVEN** the manager assigned An to Mon Sáng of the week 14/12 and has not published that week
- **WHEN** An opens `/my-calendars` on that week
- **THEN** the Mon Sáng block is greyed with a dashed border and reads "Sáng", the hours, the branch
  and "Nháp – có thể thay đổi"

#### Scenario: Published
- **GIVEN** the manager then taps Chốt lịch for that week
- **WHEN** An reloads `/my-calendars`
- **THEN** the Mon Sáng block looks like any other shift and has no "Nháp" line

#### Scenario: Mixed week
- **GIVEN** Mon–Wed are published and Thu–Sun are not, and An works Tue and Fri
- **WHEN** An opens that week
- **THEN** only the Fri block carries the "Nháp – có thể thay đổi" label
