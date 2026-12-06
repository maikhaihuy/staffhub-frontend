## 1. Copy

- [x] 1.1 `AuthContext.tsx`: logout, register toasts; "Đổi mật khẩu thành công" without "!"
- [x] 1.2 Mutation toasts: assignment, masterShift, branch, users, roles, permissions (table in proposal)
- [x] 1.3 zod messages: auth, branch, users, roles, permissions, masterShift, subShift, taskTemplate (table in proposal)
- [x] 1.4 Delete unused `src/app/(auth)/login/loginForm.tsx`
- [x] 1.5 Review fixes: `useAppMutation` fallback "Có lỗi xảy ra, vui lòng thử lại" instead of axios's English; "Đổi mật khẩu không thành công"; "Đã bỏ khỏi ca" (verb matches the UI)
- [x] 1.6 grep: no English `successMessage` / `toast.*` string and no English zod message left in `src/` (outside generated `schema.d.ts`); `tsc --noEmit` and `pnpm lint` clean

## 2. Manual QA checklist (Quin)

- [ ] 2.1 Staff: log out → "Đã đăng xuất"; Cá nhân › đổi mật khẩu with mismatched confirmation → "Mật khẩu nhập lại không khớp"; empty current password → "Nhập mật khẩu hiện tại"
- [ ] 2.2 Manager, Lịch tab: change "Giờ làm" → "Đã cập nhật giờ làm" (removing a person shows no toast; unchanged)
- [ ] 2.5 Stop the backend, then save any form (e.g. Admin edits a branch) → toast "Có lỗi xảy ra, vui lòng thử lại", not "Network Error"
- [ ] 2.3 Admin: create / edit / delete a branch, user, role and permission → Vietnamese toasts; submit each form empty → Vietnamese messages under the fields
- [ ] 2.4 `/login` still renders and logs in (the deleted `loginForm.tsx` was unused)

Archived on 2026-12-06 before QA. The manual checks above are still open for Quin.
