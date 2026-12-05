## 1. Component

- [ ] 1.1 `src/components/shared/icon-button.tsx`: `IconButton` (`label`, `tooltip`, `destructive`, `disabledReason`, Button props)

## 2. Use it

- [ ] 2.1 `/employees`, `/users`, `/branches`, `/permissions`: edit + delete → `IconButton` (names with the row's name; delete destructive); Vietnamese confirms
- [ ] 2.2 `/roles`: permissions, edit, delete (system role: disabled + "Vai trò hệ thống không xoá được"); Vietnamese confirm
- [ ] 2.3 `/shifts`: template delete → `IconButton`
- [ ] 2.4 `/shifts/[id]` header "…" and `sub-shift-template-section` khung "…" → `IconButton` inside `DropdownMenuTrigger asChild`
- [ ] 2.5 `task-template-section`: task delete → `IconButton` ("Xoá việc <title>")
- [ ] 2.6 Rescan: no icon-only `Button` without a name in `src/` (outside `components/ui`); `tsc --noEmit` and `pnpm lint` clean

## 3. Manual QA checklist (Quin)

- [ ] 3.1 Admin, `/employees`: accessibility tree names row buttons "Sửa <tên>" / "Xoá <tên>"; hover and Tab show "Sửa" / "Xoá"; delete icon red; confirm `Xoá nhân viên "…"?`
- [ ] 3.2 `/users`, `/branches`, `/permissions`, `/roles`: same; confirms in Vietnamese; `/roles` system role: disabled delete, tooltip "Vai trò hệ thống không xoá được"; 🛡 named "Phân quyền <tên>" and still opens `/roles/<id>`
- [ ] 3.3 `/shifts/[id]`: header "…" and khung "…" have names + tooltip "Tuỳ chọn"; the menu opens by click, Enter and Space
- [ ] 3.4 Sửa khung › Việc cần làm: task delete named "Xoá việc <title>", red, still deletes
