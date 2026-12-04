## MODIFIED Requirements

### Requirement: Manager scheduling pages gate on a write action of a real subject
The `/shifts` and `/shifts/[id]` pages and their navigation entry SHALL require `update` on
`master-shift-templates`, and the `/rosters` week screen and its navigation entry SHALL require
`generate` on `master-shifts` (the permission `GET /schedules/weeks/:weekStart` itself requires),
instead of the unseeded `Shift` and `Roster` subjects. They gate on a write action rather than
`read` because the Employee role is granted `read` on every scheduling subject (to see its own
shifts), so a `read` gate would expose Manager screens to Staff. `/availabilities` SHALL redirect to
`/rosters?tab=dang-ky` (keeping `branchId`) and SHALL have no navigation entry of its own.

#### Scenario: Manager reaches the template and roster screens
- **GIVEN** a seeded Manager (granted branch-scoped `update` on `master-shift-templates` and
  `generate` on `master-shifts`)
- **WHEN** they look at the sidebar and open `/shifts` and `/rosters`
- **THEN** both entries are visible and both pages render instead of the "no permission" state

#### Scenario: Staff does not see Manager scheduling screens
- **GIVEN** a seeded Employee (only `read` on scheduling subjects)
- **WHEN** they look at the sidebar or open `/shifts`, `/rosters` or `/schedule-settings`
- **THEN** no entry is shown and each page renders the "no permission" state

#### Scenario: Old availability link
- **WHEN** anyone opens `/availabilities?branchId=40`
- **THEN** they land on `/rosters?branchId=40&tab=dang-ky`, which applies the `/rosters` gate
