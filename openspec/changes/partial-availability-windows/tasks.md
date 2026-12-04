## 1. Shared pieces

- [ ] 1.1 `src/components/schedule/time-window-fields.tsx`: Cả khung / Một phần radio + Vào / Ra selects, 30′ steps built from the khung's own datetime with UTC getters; value `{ startTime, endTime } | null`; a window equal to the khung → `null`
- [ ] 1.2 `WindowSheet` shell (Dialog desktop / Drawer mobile via `useIsMobile`) with title, description, body, footer
- [ ] 1.3 `formatWindow` accepts `{ startTime, endTime }` of either an availability or an assignment (`planned*`); add `formatWindowLong` → `HH:mm – HH:mm` / "cả khung"

## 2. Staff registration (`/my-availabilities/[id]`)

- [ ] 2.1 `useUpdateAvailability` (PATCH) and Vietnamese success toasts ("Đã đăng ký ca", "Đã cập nhật đăng ký", "Đã huỷ đăng ký")
- [ ] 2.2 `AvailabilityItem`: Đăng ký → sheet; `REGISTERED` → window + Thay đổi (sheet pre-filled, Huỷ đăng ký inside); `ASSIGNED` → "Đã được xếp ca" + window; closed unchanged
- [ ] 2.3 Save paths: new → POST (with/without times); edit → PATCH with times; Một phần → Cả khung → DELETE then POST; Huỷ → DELETE
- [ ] 2.4 Deadline line "Hạn đăng ký: hết Thứ 7 trước tuần làm."; on `details.code === "REGISTRATION_CLOSED"` set a page flag for (branch, week) → amber "Đã hết hạn đăng ký tuần này." and disable the week's buttons; reset on week/branch change

## 3. Manager week screen (`/rosters`)

- [ ] 3.1 `WeekAssignment` + `assignmentSchema` gain `plannedStartTime/plannedEndTime`
- [ ] 3.2 Chip label `Tên` / `Tên 10-12`
- [ ] 3.3 `useUpdateAssignmentWindow` (PATCH `/assignments/:id`, invalidates week / assignments / masterShifts / availability)
- [ ] 3.4 "Giờ làm" sheet from the chip name (only with `update assignments`), shows the person's registration window, Cả khung → `null` for both
- [ ] 3.5 `weeklyHours` uses the planned window when set

## 4. Other screens

- [ ] 4.1 `/my-calendars`: print planned window when set, khung otherwise (placement by khung)
- [ ] 4.2 Branch schedule settings: drop `allowCustomAvailabilityTime` from schema, defaults, reset mapping and the checkbox
- [ ] 4.3 grep: no `getHours()`/`getMinutes()` in touched files; no `allowCustomAvailabilityTime` left in `src/`

## 5. Verify

- [ ] 5.1 `pnpm exec tsc --noEmit` and `pnpm lint` clean
- [ ] 5.2 Smoke test on local backend (DEV week 07/12 or later, accounts from QA notes), desktop + 390 px
- [ ] 5.3 Run `spec-reviewer` and `code-reviewer`, record findings + fixes in `review.md`

## 6. Manual QA checklist (Quin)

- [ ] 6.1 Employee `0900000001`, next open week, Mon Sáng → Một phần 10:00–12:00 → block `10:00 – 12:00`; request body has `…T10:00:00.000Z`/`…T12:00:00.000Z` on that day's date; 07:00 not offered. Manager Đăng ký tab shows `10-12`
- [ ] 6.2 Thay đổi → Cả khung → block "cả khung" (DELETE + POST in network); Thay đổi → Huỷ đăng ký → Đăng ký again
- [ ] 6.3 Current week (past deadline): Đăng ký → Lưu → toast "Đã hết hạn đăng ký ca của tuần này", line turns amber, buttons disabled
- [ ] 6.4 Manager `0900000009`: assign the `10-12` registrant → chip `Tên 10-12`; also assign them Mon Tối → footer `7,5h`
- [ ] 6.5 Manager: assign an `x` registrant, chip → Một phần 10–12 → chip `Tên 10-12`; → Cả khung → chip `Tên`, PATCH body `null`/`null`
- [ ] 6.6 Publish; Employee `/my-calendars` shows "Sáng" "10:00 - 12:00"
- [ ] 6.7 Schedule settings page: no partial-time checkbox; save body has no `allowCustomAvailabilityTime`
- [ ] 6.8 390 px: sheets open as bottom drawers, no page horizontal scroll
