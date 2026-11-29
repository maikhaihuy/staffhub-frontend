# Spec Delta

## ADDED Requirements

### Requirement: Sub shift templates carry a minimum headcount
The sub shift template form SHALL include an optional "Định mức (tối thiểu)" field bound to
`requiredHeadcount` (integer ≥ 1) alongside the existing ceiling `maxAssignments`, labelled
"Tối đa (tuỳ chọn)". When both are set the form SHALL reject `requiredHeadcount` greater than
`maxAssignments` before submitting. The template's khung list SHALL show the minimum headcount
when set.

#### Scenario: Set định mức
- **WHEN** a Manager edits khung "Sáng" and sets "Định mức (tối thiểu)" to 2
- **THEN** the app sends `requiredHeadcount: 2` and the khung row shows "Định mức 2"

#### Scenario: Minimum above ceiling
- **WHEN** "Định mức" is 3 and "Tối đa" is 2
- **THEN** the form shows an error on "Định mức" and nothing is sent
