## MODIFIED Requirements

### Requirement: Availability status drives the registration UI on this screen
The screen SHALL render each of the `Availability.status` values (`REGISTERED`, `ASSIGNED`,
`CANCELLED`) with distinct, deliberate UI, matching them exhaustively (no fallback/unknown state
for a value in the enum). An `ASSIGNED` registration on a day that is not published yet
(`subShift.masterShift.publishedAt` is `null`) SHALL also show the greyed line
"Nháp – có thể thay đổi".

#### Scenario: Registration pending assignment
- **WHEN** an `Availability` record's `status` is `REGISTERED`
- **THEN** the sub-shift's block shows the "Đã đăng ký, chờ xếp ca" badge, the window ("cả khung"
  or `HH:mm – HH:mm`) and an active "Thay đổi" action, without repeating the khung's hours (they
  are in the row label)

#### Scenario: Registration already built into a shift
- **WHEN** an `Availability` record's `status` is `ASSIGNED` and its day is published
- **THEN** the sub-shift's block shows "Đã được xếp ca" with the window, no "Nháp" line, and does
  NOT show a Thay đổi / Huỷ đăng ký action

#### Scenario: Assigned on a draft day
- **GIVEN** the manager assigned An to Mon Sáng of an unpublished week
- **WHEN** An opens "Đăng ký ca" for that week
- **THEN** the Mon Sáng block shows "Đã được xếp ca", the window and "Nháp – có thể thay đổi", and
  no Thay đổi / Huỷ đăng ký action

#### Scenario: Assignment removed
- **GIVEN** the manager removes An from Mon Sáng (the API puts the registration back to `REGISTERED`)
- **WHEN** An opens "Đăng ký ca" again
- **THEN** the block shows "Đã đăng ký, chờ xếp ca" with Thay đổi again and no "Nháp" line

#### Scenario: Cancelled registration
- **WHEN** an `Availability` record's `status` is `CANCELLED`
- **THEN** the sub-shift's block shows a plain "Đã huỷ" status badge with no Register/Unregister
  action

### Requirement: Staff change or cancel a pending registration
While a registration is `REGISTERED`, the block SHALL show the window ("cả khung" or
`HH:mm – HH:mm`) and **Thay đổi**, which opens the same sheet pre-filled, plus **Huỷ đăng ký**.
Changing to another partial window or from Cả khung to Một phần SHALL call
`PATCH /availability/:id` with both times. Changing from Một phần to Cả khung SHALL call
`PATCH /availability/:id` with `startTime: null` and `endTime: null`, so the registration keeps its
id. Huỷ đăng ký SHALL call `DELETE /availability/:id`.

#### Scenario: Partial back to whole khung
- **GIVEN** Bình's Mon Tối registration is `18:00 – 21:30`, `REGISTERED`
- **WHEN** he opens Thay đổi, picks Cả khung and saves
- **THEN** exactly one request is sent, `PATCH /availability/:id` with `startTime: null, endTime: null`,
  the registration id is unchanged, the toast reads "Đã cập nhật đăng ký" and the block shows
  "cả khung"

#### Scenario: Cancel
- **WHEN** he opens Thay đổi and taps Huỷ đăng ký
- **THEN** `DELETE /availability/:id` is sent and the block shows Đăng ký again

## ADDED Requirements

### Requirement: A change refused because the registration is assigned refreshes the screen
When `PATCH` or `DELETE /availability/:id` answers with `details.code` `ALREADY_ASSIGNED` (the
manager assigned the employee after the screen loaded), the screen SHALL show the API's message as
a toast, close the sheet and refetch the registrations, so the block shows "Đã được xếp ca" without
Thay đổi.

#### Scenario: Stale tab
- **GIVEN** An opened "Đăng ký ca" while Mon Sáng was `REGISTERED`, and the manager has since
  assigned An to Mon Sáng
- **WHEN** An taps Thay đổi › Huỷ đăng ký in that tab
- **THEN** the toast reads "Bạn đã được xếp ca này, liên hệ quản lý để đổi", the sheet closes, and the
  block shows "Đã được xếp ca" (and "Nháp – có thể thay đổi" if the day is not published); the
  registration still exists
