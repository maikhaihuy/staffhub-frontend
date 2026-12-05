# Review — vietnamese-toast-copy (B21)

Reviewed 2026-12-06 on `chore/vietnamese-toasts` (commits c9899b6, 37b68b4).

## spec-reviewer — verdict: gaps found → fixed

| Severity | Finding | Resolution |
|---|---|---|
| medium | The "Đã gỡ phân ca" toast is on `useDeleteAssignment`, which nothing calls. The Lịch tab removes people through `useUnassign`, which shows no toast, so QA 2.2 would fail | **Fixed in artifacts**: QA 2.2 now expects no toast on remove. The proposal marks the assignment hooks as unused and puts "add a toast to `useUnassign`" out of scope, since it is a UX change (note for Blaise) |
| low | Commented-out English zod code in `employee/components/form.tsx:36-40` | Left as is: comments, not shown |

## code-reviewer — verdict: fix first → fixed

| Severity | Finding | Resolution |
|---|---|---|
| major | Same as the spec-review medium (unused hook, QA 2.2) | Same fix |
| minor | Verb "gỡ" vs the UI's "Bỏ … khỏi ca" | **Fixed**: "Đã bỏ khỏi ca" |
| minor | masterShift toasts and masterShift / subShift / taskTemplate form schemas have no consumers; "ca" would blur with "loại ca" / "khung" if wired up later | Recorded in the proposal; revisit the wording when they are wired up |
| minor | "Đổi mật khẩu thất bại" vs "không thành công" elsewhere | **Fixed** |
| minor | `useAppMutation` fell back to axios's English `error.message` ("Network Error", "Request failed with status code 500") | **Fixed**: "Có lỗi xảy ra, vui lòng thử lại". QA 2.5 added |
| minor | Admin screens still mix languages (English labels and buttons in the Người dùng / Vai trò / Danh mục quyền forms, lists and drawer; RegisterForm "Username"/"Password") | Out of scope (toasts and validation only). Note for Blaise: new backlog item |
| nit | "Mật khẩu xác nhận không khớp" would match the label "Xác nhận mật khẩu mới" more closely | Kept "Mật khẩu nhập lại không khớp": the same message is used by the register and reset forms too |
