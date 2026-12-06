## ADDED Requirements

### Requirement: Staff register a whole khung or a part of it
On `/my-availabilities/[id]`, "Đăng ký" on an open khung SHALL open a sheet (dialog on desktop,
bottom drawer on phone) with **Cả khung** (default) or **Một phần**. "Một phần" SHALL offer two
dropdowns Vào / Ra in 30-minute steps limited to the khung (Ra later than Vào). Saving SHALL call
`POST /availability { employeeId, subShiftId }` for Cả khung, or with `startTime/endTime` as floating
ISO times on the khung's own date for Một phần. A partial window equal to the whole khung SHALL be
saved as Cả khung.

#### Scenario: Register part of a khung
- **GIVEN** NVL Mon 07/12 Sáng is 08:00–12:00 and open
- **WHEN** Bình taps Đăng ký, picks Một phần, Vào 10:00, Ra 12:00 and saves
- **THEN** `POST /availability` is sent with `startTime: "2026-12-07T10:00:00.000Z"`,
  `endTime: "2026-12-07T12:00:00.000Z"` and the block shows `10:00 – 12:00`

#### Scenario: Times outside the khung cannot be chosen
- **WHEN** Bình opens Một phần on Mon Sáng 08:00–12:00
- **THEN** Vào offers only 08:00 … 11:30 and Ra only times after Vào up to 12:00 (no 07:00)

### Requirement: Staff change or cancel a pending registration
While a registration is `REGISTERED`, the block SHALL show the window ("cả khung" or
`HH:mm – HH:mm`) and **Thay đổi**, which opens the same sheet pre-filled, plus **Huỷ đăng ký**.
Changing to another partial window or from Cả khung to Một phần SHALL call
`PATCH /availability/:id` with both times. Changing from Một phần to Cả khung SHALL call
`DELETE /availability/:id` then `POST /availability` without times. Huỷ đăng ký SHALL call
`DELETE /availability/:id`.

#### Scenario: Partial back to whole khung
- **GIVEN** Bình's Mon Sáng registration is `10:00 – 12:00`, `REGISTERED`
- **WHEN** he opens Thay đổi, picks Cả khung and saves
- **THEN** the old registration is deleted, a new one without times is created, and the block shows
  "cả khung"

#### Scenario: Cancel
- **WHEN** he opens Thay đổi and taps Huỷ đăng ký
- **THEN** `DELETE /availability/:id` is sent and the block shows Đăng ký again

### Requirement: Registration deadline and refused registrations
The screen SHALL show the fixed line "Hạn đăng ký: hết Thứ 7 trước tuần làm." above the week. When
the API refuses a registration write, the screen SHALL show the API's Vietnamese message. After a
`REGISTRATION_CLOSED` (`details.code`) answer, the line SHALL read "Đã hết hạn đăng ký tuần này." and
every Đăng ký / Thay đổi button of that branch and week SHALL be disabled until the week or branch
changes.

#### Scenario: Deadline passed
- **GIVEN** the current week's deadline has passed
- **WHEN** Bình taps Đăng ký on a khung of that week and saves
- **THEN** the toast reads "Đã hết hạn đăng ký ca của tuần này" and the week's buttons are disabled

## MODIFIED Requirements

### Requirement: Availability status drives the registration UI on this screen
The screen SHALL render each of the `Availability.status` values (`REGISTERED`, `ASSIGNED`,
`CANCELLED`) with distinct, deliberate UI, matching them exhaustively (no fallback/unknown state
for a value in the enum).

#### Scenario: Registration pending assignment
- **WHEN** an `Availability` record's `status` is `REGISTERED`
- **THEN** the sub-shift's block shows the "Đã đăng ký, chờ xếp ca" badge, the window ("cả khung"
  or `HH:mm – HH:mm`) and an active "Thay đổi" action, without repeating the khung's hours (they
  are in the row label)

#### Scenario: Registration already built into a shift
- **WHEN** an `Availability` record's `status` is `ASSIGNED`
- **THEN** the sub-shift's block shows "Đã được xếp ca" with the window and does NOT show a
  Thay đổi / Huỷ đăng ký action

#### Scenario: Cancelled registration
- **WHEN** an `Availability` record's `status` is `CANCELLED`
- **THEN** the sub-shift's block shows a plain "Đã huỷ" status badge with no Register/Unregister
  action
