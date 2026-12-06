## 1. Copy

- [x] 1.1 `task-template-section.tsx`: "Add" → "Thêm"
- [x] 1.2 `ui/dialog.tsx`, `ui/sheet.tsx`: sr-only "Close" → "Đóng"
- [x] 1.3 `AuthContext.tsx` login: "Login successful!" → "Đăng nhập thành công"; fallback "Login failed" → "Đăng nhập không thành công"
- [x] 1.4 `ui/sidebar.tsx`: sheet title/description → "Menu" / "Chọn trang bạn muốn mở"; trigger sr-only and rail `aria-label`/`title` → "Mở hoặc thu gọn menu"
- [x] 1.5 `ui/pagination.tsx`: "Trang đầu" / "Trang trước" / "Trang sau" / "Trang cuối"; ellipsis "Các trang khác"; landmark "Phân trang"
- [x] 1.6 `grep` shows none of the old strings in `src/` (except unused `breadcrumb`/`spinner`); `tsc --noEmit` and `pnpm lint` clean

## 2. Manual QA checklist (Quin)

- [x] 2.1 Admin, `/shifts/[id]` › Sửa khung › Việc cần làm: button reads "Thêm"
- [x] 2.2 Any dialog: accessibility tree names the close button "Đóng"
- [x] 2.3 Log in → toast "Đăng nhập thành công"; wrong password → the API's message (or "Đăng nhập không thành công")
- [x] 2.4 390px: menu sheet is announced as "Menu"; the top bar button is still "Mở menu" (from #36); desktop rail tooltip "Mở hoặc thu gọn menu"
- [x] 2.5 `/employees` pagination: buttons named "Trang đầu", "Trang trước", "Trang sau", "Trang cuối"

QA passed 2026-12-06 (Quin): `staffhub-docs/qa/2026-12-06-prs-52-53-54-and-p2b.md`.
