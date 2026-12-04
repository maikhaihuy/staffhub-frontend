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

### Requirement: Availability review and employee pages gate on a write action
The `/employees` page and its navigation entry SHALL require `update` on `employees`, instead of
`read` on `employees`, because the Employee role holds `read` on `employees` too. `/availabilities`
is no longer a page of its own: it SHALL only redirect to the `/rosters` week screen's Đăng ký tab
(see "Manager scheduling pages gate on a write action of a real subject"), SHALL have no
navigation entry, and the registrations it used to list are gated by the `/rosters` gate
(`generate` on `master-shifts`). Neither `read` on `availability` nor `update` on `availability`
separates Staff from Managers (the Employee role holds `$self`-scoped CRUD on its own rows), so no
screen gates on them.

#### Scenario: Manager reaches the employee screen and the registrations tab
- **GIVEN** a seeded Manager (`create/read/update` on `employees`; branch-scoped `generate` on
  `master-shifts`)
- **WHEN** they look at the sidebar and open `/employees` and `/availabilities`
- **THEN** "Nhân viên" is visible and `/employees` renders; `/availabilities` lands on
  `/rosters?tab=dang-ky`, which renders; there is no separate availability entry in the sidebar

#### Scenario: Staff does not see the availability or employee screens
- **GIVEN** a seeded Employee (`read` on `employees`; `$self`-scoped CRUD on `availability`;
  `$self`-scoped `read`/`check-in`/`check-out` on `assignments`)
- **WHEN** they look at the sidebar or open `/availabilities` or `/employees`
- **THEN** no entry is shown; `/employees` renders the "no permission" state and `/availabilities`
  lands on `/rosters`, which renders the "no permission" state
