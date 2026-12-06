## 1. Shared pieces

- [x] 1.1 `src/components/schedule/time-window-fields.tsx`: Cả khung / Một phần radio + Vào / Ra selects, 30′ steps built from the khung's own datetime with UTC getters; value `{ startTime, endTime } | null`; a window equal to the khung → `null`
- [x] 1.2 `WindowSheet` shell (Dialog desktop / Drawer mobile via `useIsMobile`) with title, description, body, footer
- [x] 1.3 `formatWindow` accepts `{ startTime, endTime }` of either an availability or an assignment (`planned*`); add `formatWindowLong` → `HH:mm – HH:mm` / "cả khung"

## 2. Staff registration (`/my-availabilities/[id]`)

- [x] 2.1 `useUpdateAvailability` (PATCH) and Vietnamese success toasts ("Đã đăng ký ca", "Đã cập nhật đăng ký", "Đã huỷ đăng ký")
- [x] 2.2 `AvailabilityItem`: Đăng ký → sheet; `REGISTERED` → window + Thay đổi (sheet pre-filled, Huỷ đăng ký inside); `ASSIGNED` → "Đã được xếp ca" + window; closed unchanged
- [x] 2.3 Save paths: new → POST (with/without times); edit → PATCH with times; Một phần → Cả khung → DELETE then POST; Huỷ → DELETE
- [x] 2.4 Deadline line "Hạn đăng ký: hết Thứ 7 trước tuần làm."; on `details.code === "REGISTRATION_CLOSED"` set a page flag for (branch, week) → amber "Đã hết hạn đăng ký tuần này." and disable the week's buttons; reset on week/branch change

## 3. Manager week screen (`/rosters`)

- [x] 3.1 `WeekAssignment` + `assignmentSchema` gain `plannedStartTime/plannedEndTime`
- [x] 3.2 Chip label `Tên` / `Tên 10-12`
- [x] 3.3 `useUpdateAssignmentWindow` (PATCH `/assignments/:id`, invalidates week / assignments / masterShifts / availability)
- [x] 3.4 "Giờ làm" sheet from the chip name (only with `update assignments`), shows the person's registration window, Cả khung → `null` for both
- [x] 3.5 `weeklyHours` uses the planned window when set

## 4. Other screens

- [x] 4.1 `/my-calendars`: print planned window when set, khung otherwise (placement by khung)
- [x] 4.2 Branch schedule settings: drop `allowCustomAvailabilityTime` from schema, defaults, reset mapping and the checkbox
- [x] 4.3 grep: no `getHours()`/`getMinutes()` in touched files; no `allowCustomAvailabilityTime` left in `src/`

## 5. Verify

- [x] 5.1 `pnpm exec tsc --noEmit` and `pnpm lint` clean
- [x] 5.2 Smoke test on local backend (DEV week 07/12 or later, accounts from QA notes), desktop + 390 px
- [x] 5.3 Run `spec-reviewer` and `code-reviewer`, record findings + fixes in `review.md`

## 6. Manual QA checklist (Quin)

- [x] 6.1 Employee `0900000001`, next open week, Mon Sáng → Một phần 10:00–12:00 → block `10:00 – 12:00`; request body has `…T10:00:00.000Z`/`…T12:00:00.000Z` on that day's date; 07:00 not offered. Manager Đăng ký tab shows `10-12`
- [x] 6.2 Thay đổi → Cả khung → block "cả khung" (DELETE + POST in network); Thay đổi → Huỷ đăng ký → Đăng ký again
- [x] 6.3 Current week (past deadline): Đăng ký → Lưu → toast "Đã hết hạn đăng ký ca của tuần này", line turns amber, buttons disabled
- [x] 6.4 Manager `0900000009`: assign the `10-12` registrant → chip `Tên 10-12`; also assign them Mon Tối → footer `7,5h`
- [x] 6.5 Manager: assign an `x` registrant, chip → Một phần 10–12 → chip `Tên 10-12`; → Cả khung → chip `Tên`, PATCH body `null`/`null`
- [x] 6.6 Publish; Employee `/my-calendars` shows "Sáng" "10:00 - 12:00"
- [x] 6.7 Schedule settings page: no partial-time checkbox; save body has no `allowCustomAvailabilityTime`
- [x] 6.8 390 px: sheets open as bottom drawers, no page horizontal scroll

QA passed 2026-12-05 (Quin): `staffhub-docs/qa/2026-12-05-partial-availability-windows.md`; re-checked on 2026-12-06 in `staffhub-docs/qa/2026-12-06-prs-52-53-54-and-p2b.md`.
