# Review — manager-weekly-scheduling

Branch `feature/manager-weekly-scheduling`, reviewed 2026-12-04 against backend `develop` @ `f2b1237`.
After fixes: `tsc --noEmit` ✅ · `pnpm lint` ✅ · `pnpm build` ✅.

## spec-reviewer — gaps found (no requirement missing)

| Finding | Fix |
|---|---|
| Task 4.4: `useCreateAssignment` left with no callers | Removed |
| `requiredHeadcount` added to `subShiftLiteSchema`, unused | Removed |
| Design said key `["week-schedule", …]`; code uses `["weekSchedule", …]` and also invalidates assignments / master shifts | design.md Decision 1 updated |
| Design said the Chưa mở card shows on "both tabs"; code hides the tab bar | design.md States table updated (intended) |
| `WeekNavigator` moved to `src/components/schedule/` (still used by my-calendars, my-shift-history) — unplanned | Recorded in design.md Decision 8 |
| Only the chip being removed was disabled during a removal | All ✕ disabled while a removal is pending |

## code-reviewer — fix first

| Sev | Finding | Fix |
|---|---|---|
| major | Staff registration buttons in English ("Register" / "Unregister") | "Đăng ký" / "Huỷ đăng ký" |
| major | Employee list loading/error ignored → Đăng ký tab says "Chi nhánh chưa có nhân viên.", picker drops "Chưa đăng ký" | Skeleton while loading; error + "Thử lại" before rendering the tabs |
| minor | `?week=2026-13-45` crashes (`toISOString` on Invalid Date) | Falls back to this week |
| minor | Branches request error → endless skeleton | Error + "Thử lại" |
| minor | "Mở đăng ký tuần" clickable before templates load → 400 instead of the chooser | Disabled until templates loaded |
| minor | Picker ignores `maxAssignments` | "Xếp" replaced by "Đủ người" when full |
| minor | Inline `["masterShifts"]` key; availability cache not invalidated after assign | `queryKeys.masterShifts.all()` added; `availability` invalidated too |
| minor | Closed khung hides the employee's action behind "Nghỉ"/"Đóng cửa" | Kept: matches the spec (status badge stays, action hidden) |
| minor | Khung matched by `title` across days | Kept: days of a week come from one template, titles are unique per template. Revisit if templates allow duplicate titles |

## Notes
- The existing `employee-availability-registration` scenarios still name the buttons "Register" / "Unregister"; the labels are now Vietnamese — fold into the main spec at the next `/opsx:consolidate`.
- Task 1.2 (Manager `GET /employees` covers the branch) needs a running backend — part of QA 6.4.

## Manual smoke test (Pippo, 2026-12-04, local backend `develop`, branch DEV, week 07/12)
Manager `0900000009`, desktop 1200 px and 390 px:
- Only the "Chi nhánh Dev" tab; no "Ca đăng ký" menu entry. "Chưa mở" → **Mở đăng ký tuần** → 7 days × Sáng/Trưa/Tối, "Nháp", "Hạn đăng ký: hết Thứ 7 05/12".
- T2 Sáng: picker lists both staff under "Chưa đăng ký"; Xếp → chip + `1/2`. Nghỉ while staffed → toast "Khung đã có người, gỡ phân ca trước khi đóng", unchanged. ✕ then Nghỉ → grey "Nghỉ". CN Đóng cửa → whole row "Đóng cửa".
- Đăng ký tab: both staff rows, "Nghỉ" column, horizontal scroll inside its box.
- 390 px: page width stays 390 (no page scroll), day column sticky, Chốt lịch full width, picker opens as a bottom drawer.
- **Chốt lịch not clicked** (no undo) — left for QA.
Employee `0900000001`: found `/my-availabilities` 404 and no week navigation (fixed, tasks 5.3–5.4); next week then shows all 3 khung, T2 Sáng "Nghỉ", CN "Đóng cửa".

Test data left on the local DB: DEV week 07/12 opened (Nháp), T2 07/12 Sáng = Nghỉ, CN 13/12 = Đóng cửa, no assignments.

## Known follow-up (not in this change)
- The staff registration grid uses fixed period bands (Sáng 0–12, Trưa 12–18, Tối 18–24, `src/components/schedule/periods.ts`). A khung 16:00–21:30 spans Trưa+Tối, so blocks sit side by side and the time text is clipped — cramped on desktop, worse on a phone. The grid is shared with `/my-calendars` (spec `weekly-shift-period-layout`), so changing it needs its own brief (e.g. bands from the branch's khung, or a day × khung table like the manager screen).
- Pre-existing, untouched: the day headers on that grid use `toLocaleDateString()` (shows `12/7/2026`, US order).
