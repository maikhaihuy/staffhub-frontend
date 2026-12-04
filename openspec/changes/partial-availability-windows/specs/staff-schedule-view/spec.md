## ADDED Requirements

### Requirement: Own shift shows its planned window
On `/my-calendars`, a shift whose assignment has `plannedStartTime/plannedEndTime` SHALL show those
times (`HH:mm - HH:mm`, floating) instead of the khung's; without them it SHALL show the khung's
times. The block stays placed by the khung's period band(s).

#### Scenario: Partial shift
- **GIVEN** Bình is assigned Mon Sáng (08:00–12:00) with planned 10:00–12:00 and the week is published
- **WHEN** he opens `/my-calendars`
- **THEN** the Mon block reads "Sáng" and "10:00 - 12:00"
