# Spec Delta

## ADDED Requirements

### Requirement: Employee termination date
The employee create/edit form SHALL include an optional "Ngày nghỉ việc" date field bound to
`terminationDate` (sent as `YYYY-MM-DD`, built from local calendar components; clearing it on
edit SHALL send `null`). The employee list SHALL mark an employee whose `terminationDate` is on
or before today with a "Đã nghỉ" badge. A backend field error on `terminationDate` SHALL be shown
on that field.

#### Scenario: Record a leaving employee
- **WHEN** a Manager sets "Ngày nghỉ việc" to 15/12/2026 and saves
- **THEN** the app sends `terminationDate: "2026-12-15"`

#### Scenario: Clear it
- **WHEN** the Manager clears the field and saves
- **THEN** the app sends `terminationDate: null`
