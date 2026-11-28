# Spec Delta

## ADDED Requirements

### Requirement: Shift template and roster pages gate on backend subjects
The `/shifts` and `/shifts/[id]` pages and their navigation entry SHALL require `read` on
`master-shift-templates`, and the `/rosters` page and its navigation entry SHALL require `read`
on `master-shifts` — subjects the backend actually grants — instead of the unseeded `Shift` and
`Roster` subjects.

#### Scenario: Manager reaches the template and roster screens
- **GIVEN** a seeded Manager (granted branch-scoped `read` on `master-shift-templates` and
  `master-shifts`)
- **WHEN** they look at the sidebar and open `/shifts` and `/rosters`
- **THEN** both entries are visible and both pages render instead of the "no permission" state
