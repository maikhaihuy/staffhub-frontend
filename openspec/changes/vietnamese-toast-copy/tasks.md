## 1. Copy

- [ ] 1.1 `AuthContext.tsx`: logout, register toasts; "Đổi mật khẩu thành công" without "!"
- [ ] 1.2 Mutation toasts: assignment, masterShift, branch, users, roles, permissions (table in proposal)
- [ ] 1.3 zod messages: auth, branch, users, roles, permissions, masterShift, subShift, taskTemplate (table in proposal)
- [ ] 1.4 Delete unused `src/app/(auth)/login/loginForm.tsx`
- [ ] 1.5 grep: no English `successMessage` / `toast.*` string and no English zod message left in `src/` (outside generated `schema.d.ts`); `tsc --noEmit` and `pnpm lint` clean

## 2. Manual QA checklist (Quin)

- [ ] 2.1 Staff: log out → "Đã đăng xuất"; Cá nhân › đổi mật khẩu with mismatched confirmation → "Mật khẩu nhập lại không khớp"; empty current password → "Nhập mật khẩu hiện tại"
- [ ] 2.2 Manager, Lịch tab: remove an assignment → "Đã gỡ phân ca"; change "Giờ làm" → "Đã cập nhật giờ làm"
- [ ] 2.3 Admin: create / edit / delete a branch, user, role and permission → Vietnamese toasts; submit each form empty → Vietnamese messages under the fields
- [ ] 2.4 `/login` still renders and logs in (the deleted `loginForm.tsx` was unused)
