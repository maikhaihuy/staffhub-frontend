## 1. Data

- [x] 1.1 `types/index.ts`: `ScheduleWarningCode` (8 codes), `ScheduleWarning`
- [x] 1.2 `endpoints.ts` `SCHEDULES.WEEKS.VALIDATION(weekStart)`; `queryKeys.weekSchedule.validation(branchId, weekStart)` under the `["weekSchedule"]` prefix
- [x] 1.3 `weekSchedule.service.ts` `getValidation(branchId, weekStart)`; hook `useGetWeekValidation(branchId, weekStart, enabled)`
- [x] 1.4 `utils/warnings.ts` `indexWarnings()` (D2)

## 2. UI

- [x] 2.1 `warnings-panel.tsx`: header count, grouped list, loading / empty / error, item → scroll + highlight (D3)
- [x] 2.2 `week-screen.tsx`: fetch validation, lay out panel (right column ≥ lg, collapsible above the grid below lg)
- [x] 2.3 `roster-grid.tsx`: cell red border, red chips (incl. `MAX_KHUNG_PER_DAY`), day-row coverage line, tooltips + `aria-description`, `id`s for scrolling (D4)
- [x] 2.4 Counter colour from `UNDER_HEADCOUNT` only; drop the amber logic (D5)
- [x] 2.5 Publish dialog "Còn N cảnh báo đỏ." (D6)

## 3. Verify

- [x] 3.1 `pnpm exec tsc --noEmit` and `pnpm lint` clean (no `pnpm build` while the dev server runs)
- [ ] 3.2 Run `spec-reviewer` and `code-reviewer`; fix findings; record them in `review.md`

## 4. Manual QA (DEV re-seeded after backend #72, NVL with the QĐ-39 config; Manager `0900000009`)

- [ ] 4.1 Open week, Mon Sáng only one person → panel "1 cảnh báo" with the API's `UNDER_COVERAGE` message; Mon row shows "10:00–12:00" in red; counter `1/1` neutral
- [ ] 4.2 Assign a second person `10-12` to Mon Sáng → the warning and marker disappear without reload (Network: `GET …/validation` after the `POST /assignments`)
- [ ] 4.3 Assign an unregistered employee to Tue Trưa → cell red border, chip red, tooltip on hover shows "Chưa đăng ký…"; panel item → grid scrolls to Tue Trưa and it flashes
- [ ] 4.4 Same employee in 3 khung on Wed (limit 2) → all 3 chips red, one panel item
- [ ] 4.5 A khung under định mức → counter red with ⚠; a probation-only khung → message ends "(quản lý đứng kèm?)"
- [ ] 4.6 Remove people from a khung with a warning, set it Nghỉ → its warnings go
- [ ] 4.7 Chốt lịch with warnings left → dialog shows "Còn N cảnh báo đỏ.", confirming publishes
- [ ] 4.8 A week with no problems → "Không có cảnh báo", no markers
- [ ] 4.9 DevTools: block `…/validation` → panel "Không tải được cảnh báo." + Thử lại; grid and assigning still work
- [ ] 4.10 390px: panel collapsed above the grid with the count; open it, tap an item → grid scrolls sideways to the cell; no page horizontal scroll
