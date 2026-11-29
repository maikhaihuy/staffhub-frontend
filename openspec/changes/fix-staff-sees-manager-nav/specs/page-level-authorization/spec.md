# Spec Delta

## ADDED Requirements

### Requirement: Availability review and employee pages gate on a write action
The `/availabilities` page and its navigation entry SHALL require `create` on `assignments`, and
the `/employees` page and its navigation entry SHALL require `update` on `employees`, instead of
`read` on `availability` / `employees`. The Employee role holds `read` on `employees` and full CRUD
on its own `availability` rows (while Manager holds only `read` there), so neither subject's
`read` — nor `availability`'s `update` — separates Staff from Managers. Creating an assignment is
the `/availabilities` page's own write action.

#### Scenario: Manager reaches the availability and employee screens
- **GIVEN** a seeded Manager (branch-scoped CRUD on `assignments`; `create/read/update` on
  `employees`)
- **WHEN** they look at the sidebar and open `/availabilities` and `/employees`
- **THEN** both entries are visible and both pages render instead of the "no permission" state

#### Scenario: Staff does not see the availability or employee screens
- **GIVEN** a seeded Employee (`read` on `employees`; `$self`-scoped CRUD on `availability`;
  `$self`-scoped `read`/`check-in`/`check-out` on `assignments`)
- **WHEN** they look at the sidebar or open `/availabilities` or `/employees`
- **THEN** no entry is shown and each page renders the "no permission" state
