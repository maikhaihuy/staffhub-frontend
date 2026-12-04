## 1. Shared grid

- [x] 1.1 `weekly-period-grid.tsx`: optional `rows?: { id; label; sublabel? }[]` prop, default from `PERIODS`; widen `WeeklyPeriodGridBlock.periods` to `string[]` (row ids); every row count / label / background cell / nested grid / `periodRowRange` reads the resolved rows; sublabel rendered under the label in the sticky column
- [x] 1.2 Confirm `/my-calendars` and `/my-shift-history` compile unchanged (no edits needed there)

## 2. Đăng ký ca

- [x] 2.1 `scheduleTable.tsx`: collect the week's khung (title + `getTime(start)` + `getTime(end)`) across opened days → rows sorted by start, end, title, label = title, sublabel = `HH:mm – HH:mm`; no khung → omit `rows` (default bands)
- [x] 2.2 `scheduleTable.tsx`: sort each day's sub-shifts by `startTime`; each block's `periods` = `[its khung row id]`
- [x] 2.3 `availability-item.tsx`: remove the time range; badge (icon + status label) only when a registration exists; drop the duplicated status text; Đăng ký / Huỷ đăng ký / Nghỉ / Đóng cửa unchanged

- [x] 2.4 (review follow-up, Huy approved 2026-12-05) `availability-item.tsx`: status label "Đã hủy" → "Đã huỷ", matching "Huỷ đăng ký" and the rest of the app
- [x] 2.5 (found in 3.4 at 390px, pre-existing) `my-availabilities/[id]/page.tsx`: `min-w-0` on the page wrapper so the grid scrolls inside its box instead of widening the whole page (header/week buttons were off-screen)

## 3. Verify

- [x] 3.1 `pnpm exec tsc --noEmit` passes
- [x] 3.2 `pnpm lint` passes
- [x] 3.3 `pnpm build` passes
- [x] 3.4 Manual (QA), DEV branch, template Sáng 8–12 / Trưa 12–16 / Tối 16–21:30, week 14/12 – 20/12:
  - **Employee** `0900000001`, 1280px, `/my-availabilities/<id>`: rows top→bottom "Sáng 08:00 – 12:00", "Trưa 12:00 – 16:00", "Tối 16:00 – 21:30"; each day's Tối card in the Tối row, full column width, one card per cell; no truncated text.
  - Accessibility tree per day reads Sáng, Trưa, Tối.
  - Đăng ký on Tối Mon → `POST /availability {employeeId, subShiftId}` 201 → badge "Đã đăng ký, chờ xếp ca" + "Huỷ đăng ký" in the Tối row; Huỷ → `DELETE /availability/:id`.
  - A khung closed by the Manager shows "Nghỉ" in its own row; a closed day shows "Đóng cửa" in all 3 rows (evidence screen `employee-closed-khung-day.png`).
  - A week with no opened day: 3 default bands (Sáng/Trưa/Tối), empty, no error.
  - **390px**: grid scrolls inside its box, khung label column pinned, today scrolled into view.
  - Regression: `/my-calendars` (Bản biểu) and `/my-shift-history` (Bản ký) still show Sáng / Trưa / Tối bands as before.

  - **Result 2026-12-05 (Pippo, Playwright, local dev + backend `develop`):** 1440px and 390px pass — rows Sáng/Trưa/Tối with times, Tối in its own row, full-width cards, DOM order Sáng/Trưa/Tối, register → "Đã đăng ký, chờ xếp ca" + "Huỷ đăng ký" → unregister OK, closed Sunday "Đóng cửa" in all 3 rows, empty week shows 3 default bands. 390px page overflow fixed (2.5). Bản biểu / Bản ký: no published shifts for this employee locally, only empty states seen — re-check with data on DEV.
