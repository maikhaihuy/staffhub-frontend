# page-level-authorization Specification

## Purpose

TBD - created by archiving change `enforce-authorization-across-dashboard`. Update Purpose after
reviewing the change.
## Requirements
### Requirement: Dashboard pages gate rendering on CASL ability
Every `(dashboard)` page with an established `action`/`subject` permission SHALL check the
current user's CASL ability for that pair before rendering its real content, instead of
rendering unconditionally for any authenticated session. This applies to every page listed under
`ADMIN_ROUTES` or `MANAGER_ROUTES` in `src/constants/routes.ts` (including their dynamic detail
routes), plus `branches` and `permission-simulator`.

General self-service pages listed under `GENERAL_ROUTES` (which by convention carry no
`requiredPermission`, per that file's own doc comment) are explicitly out of scope: they have no
established permission subject to check, and inventing one risks locking out users who currently
have legitimate access. This includes `attendanceTracking` and `my-calendars` (unbuilt scaffold
placeholders whose permission model is deferred to a separate, not-yet-started change) and
`my-availabilities/[id]` (a real page with no self-service-scoped permission convention yet - the
only related subject, `availability`, is the *manager's* review-all-submissions grant, not a
staff member's own).

#### Scenario: User lacks the required ability
- **WHEN** an authenticated user whose resolved abilities do not grant the page's required
  `action`/`subject` navigates to that page (directly, via bookmark, or via a link)
- **THEN** the page renders a "no access" state in place of its real content, and no
  page-specific data fetches or mutations for that page's content are triggered

#### Scenario: User has the required ability
- **WHEN** an authenticated user whose resolved abilities grant the page's required
  `action`/`subject` navigates to that page
- **THEN** the page renders its real content as before

#### Scenario: Ability is still loading
- **WHEN** a user navigates to a gated page and `useAbility()` has not yet resolved
- **THEN** the page renders a loading state and neither the "no access" state nor the real
  content is shown until the ability check completes

### Requirement: Expired or malformed session tokens are rejected at the edge
`src/middleware.ts` SHALL validate the `access_token` cookie's expiry (`exp` claim) in addition
to checking its presence, for every non-public route, before allowing the request through to a
dashboard page.

#### Scenario: Token is missing
- **WHEN** a request for a non-public path carries no `access_token` cookie
- **THEN** the request is redirected to `/login` with a `returnUrl` pointing back at the
  originally requested path

#### Scenario: Token is present but expired or malformed
- **WHEN** a request for a non-public path carries an `access_token` cookie whose payload cannot
  be decoded, or whose `exp` claim is in the past
- **THEN** the `access_token` cookie is cleared and the request is redirected to `/login` with a
  `returnUrl` pointing back at the originally requested path

#### Scenario: Token is present and valid
- **WHEN** a request for a non-public path carries an `access_token` cookie whose payload decodes
  and whose `exp` claim is in the future
- **THEN** the request proceeds to the requested page

### Requirement: Middleware does not perform role/ability-level route gating
`src/middleware.ts` SHALL limit its checks to authentication validity (token presence and
expiry) and SHALL NOT deny or redirect a request based on the user's role or CASL abilities.
Role/ability-level gating is performed exclusively client-side via CASL, per the "Dashboard
pages gate rendering on CASL ability" requirement above.

#### Scenario: Authenticated user without a required ability reaches the page shell
- **WHEN** a request carries a valid, unexpired `access_token` cookie for a dashboard route the
  user's abilities do not grant
- **THEN** middleware allows the request through to the page (it is not redirected or blocked at
  the middleware layer), and the page itself is responsible for rendering the "no access" state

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
