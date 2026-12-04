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
