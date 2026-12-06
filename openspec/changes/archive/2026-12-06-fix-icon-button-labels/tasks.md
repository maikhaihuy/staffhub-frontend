## 1. Component

- [x] 1.1 `src/components/shared/icon-button.tsx`: `IconButton` (`label`, `tooltip`, `destructive`, `disabledReason`, Button props)

## 2. Use it

- [x] 2.1 `/employees`, `/users`, `/branches`, `/permissions`: edit + delete → `IconButton` (names with the row's name; delete destructive); Vietnamese confirms
- [x] 2.2 `/roles`: permissions, edit, delete (system role: disabled + "Vai trò hệ thống không xoá được"); Vietnamese confirm
- [x] 2.3 `/shifts`: template delete → `IconButton`
- [x] 2.4 `/shifts/[id]` header "…" and `sub-shift-template-section` khung "…" → `IconButton` inside `DropdownMenuTrigger asChild`
- [x] 2.5 `task-template-section`: task delete → `IconButton` ("Xoá việc <title>")
- [x] 2.6 Review fixes: `aria-disabled` instead of a span wrapper; no tooltip on menu focus return; coverage rows and the copy-password button → `IconButton`; task delete confirm; row actions `gap-2`
- [x] 2.7 Rescan: no icon-only `Button` without a name in `src/` (outside `components/ui`); `tsc --noEmit` and `pnpm lint` clean

## 3. Manual QA checklist (Quin)

- [ ] 3.1 Admin, `/employees`: accessibility tree names row buttons "Sửa <tên>" / "Xoá <tên>"; hover and Tab show "Sửa" / "Xoá"; delete icon red; confirm `Xoá nhân viên "…"?`
- [ ] 3.2 `/users`, `/branches`, `/permissions`, `/roles`: same; confirms in Vietnamese; `/roles` system role: disabled delete, tooltip "Vai trò hệ thống không xoá được"; 🛡 named "Phân quyền <tên>" and still opens `/roles/<id>`
- [ ] 3.3 `/shifts/[id]`: header "…" and khung "…" have names + tooltip "Tuỳ chọn"; the menu opens by click, Enter and Space
- [ ] 3.4 Sửa khung › Việc cần làm: task delete named "Xoá việc <title>", red, asks `Xoá việc "…"?`, then deletes
- [ ] 3.5 `/schedule-settings` coverage rows: "Sửa <rule>" / "Xoá <rule>", tooltips, delete red; Nhân viên › reset password › copy button named "Sao chép mật khẩu tạm"
- [ ] 3.6 `/shifts/[id]`: open a "…" menu, press Escape → focus back on "…", no tooltip left showing; `/roles` system role: Tab reaches the disabled delete once, it reads "Xoá <tên>" and the tooltip gives the reason, Enter does nothing

Archived on 2026-12-06 before QA. The manual checks above are still open for Quin.
