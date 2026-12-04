## MODIFIED Requirements

### Requirement: Branch schedule config can be edited
The page SHALL show and edit the branch's `maxKhungPerDay` (empty = no limit, otherwise an
integer ≥ 1). It SHALL NOT show or send `allowCustomAvailabilityTime` (partial registration is always
allowed). When the branch has no schedule config yet the first save SHALL create it
(`POST /branch-schedule-configs`); later saves SHALL update it (`PATCH /branch-schedule-configs/:id`).

#### Scenario: First save creates the config
- **GIVEN** NVL has no schedule config (`GET /branch-schedule-configs/branch/:id` → 404)
- **WHEN** the Manager sets "Tối đa số khung / người / ngày" to 2 and saves
- **THEN** the app sends `POST /branch-schedule-configs` with `branchId` and `maxKhungPerDay: 2`
  and shows the saved value

#### Scenario: Custom-time setting is gone
- **WHEN** the Manager opens the schedule settings page and saves
- **THEN** no "Cho phép đăng ký rảnh một phần khung" checkbox is shown and the request body has no
  `allowCustomAvailabilityTime`
