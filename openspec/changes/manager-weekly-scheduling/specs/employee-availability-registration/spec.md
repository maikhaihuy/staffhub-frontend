## ADDED Requirements

### Requirement: Every khung of a day is shown, closed ones are not selectable
The "Đăng ban" screen SHALL render every sub-shift (khung) of each day's master shift, not only the
first one. A khung with `isClosed` SHALL be shown greyed with "Nghỉ", and every khung of a master
shift with `isClosed` SHALL be shown greyed with "Đóng cửa"; neither SHALL offer a Register action.
An existing registration on a closed khung or day keeps its status badge but offers no Register /
Unregister action.

#### Scenario: Three khung per day
- **GIVEN** NVL's week was opened from a template with Sáng, Trưa and Tối
- **WHEN** an NVL employee opens the screen
- **THEN** Sáng, Trưa and Tối are shown for every opened day

#### Scenario: Closed khung
- **GIVEN** the manager closed Thu Tối
- **WHEN** the employee opens the screen
- **THEN** Thu Tối reads "Nghỉ" and has no Register button

#### Scenario: Closed day
- **GIVEN** the manager closed Sunday
- **THEN** every khung on Sunday reads "Đóng cửa" and has no Register button

### Requirement: The employee can reach their own registration page and pick the week
The "Đăng ký ca" navigation entry (`/my-availabilities`) SHALL open the signed-in employee's own
page (`/my-availabilities/<employeeId>`), and SHALL show "Tài khoản của bạn chưa gắn với nhân viên
nào nên chưa đăng ký ca được." for an account with no linked employee. The page SHALL offer week
navigation (previous / "Tuần này" / next), because registration is for an upcoming week.

#### Scenario: Open from the menu
- **WHEN** employee 1 clicks "Đăng ký ca"
- **THEN** they land on `/my-availabilities/1` showing the current week

#### Scenario: Register for next week
- **GIVEN** the manager opened week 07/12
- **WHEN** the employee clicks "Tuần sau"
- **THEN** the khung of 07/12 – 13/12 are shown with their Đăng ký / Nghỉ / Đóng cửa state
