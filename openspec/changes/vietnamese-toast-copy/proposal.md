## Why

Backlog **B21**: success/error toasts and form validation messages are still hard-coded in
English. Examples:
- "Logged out successfully" after a staff member logs out;
- "Passwords don't match" under the change-password form;
- "Branch name is required".

The app's copy must be Vietnamese, warm and simple (`CLAUDE.md` "Copy & Tone"). Most features
already follow the pattern `Đã <động từ> <đối tượng>` ("Đã đăng ký ca", "Đã xoá khung", "Đã cập nhật
loại ca"). Availability (P2b) and the login toasts (#38) are already done.

## What Changes

Copy only; no behaviour change. Staff-facing strings first, then Manager / Admin.

**Toasts** (`useAppMutation` `successMessage`, `toast.*`):

| Where | Before | After |
|---|---|---|
| `AuthContext` logout | "Logged out successfully" / "Logout failed" | "Đã đăng xuất" / "Đăng xuất không thành công" |
| `AuthContext` register | "Registration successful!" / fallback "Registration failed" | "Đăng ký tài khoản thành công" / "Đăng ký tài khoản không thành công" |
| assignment (`useUpdateAssignment` / `useDeleteAssignment`, currently unused) | "Assignment updated" / "Assignment removed" | "Đã cập nhật phân ca" / "Đã bỏ khỏi ca" |
| masterShift | "Shift created" / "updated" / "deleted" | "Đã tạo ca" / "Đã cập nhật ca" / "Đã xoá ca" |
| branch | "Branch created" / "updated" / "deleted" | "Đã tạo chi nhánh" / "Đã cập nhật chi nhánh" / "Đã xoá chi nhánh" |
| users | "User created" / "updated" / "deleted" | "Đã tạo người dùng" / "Đã cập nhật người dùng" / "Đã xoá người dùng" |
| users | "Managed branches updated" / "Managed branch removed" | "Đã cập nhật chi nhánh quản lý" / "Đã bỏ chi nhánh quản lý" |
| roles | "Role created" / "updated" / "deleted" | "Đã tạo vai trò" / "Đã cập nhật vai trò" / "Đã xoá vai trò" |
| permissions | "Permission created" / "updated" / "deleted", "Permissions updated" | "Đã tạo quyền" / "Đã cập nhật quyền" / "Đã xoá quyền", "Đã cập nhật phân quyền" |

**Form messages** (zod):

| Where | Before | After |
|---|---|---|
| `auth.schema` (register, change, reset password) | "Passwords don't match" | "Mật khẩu nhập lại không khớp" |
| `auth.schema` change password | "Current password is required" | "Nhập mật khẩu hiện tại" |
| `branch/schemas` | "Branch name / Abbreviation / Address is required", "Invalid email format" | "Nhập tên chi nhánh" / "Nhập tên viết tắt" / "Nhập địa chỉ", "Email không hợp lệ" |
| `users/schemas` | "Full name / Phone number is required", "Invalid URL", "At least one role is required" | "Nhập họ tên" / "Nhập số điện thoại", "Đường dẫn không hợp lệ", "Chọn ít nhất một vai trò" |
| `roles/schemas` | "Role name is required" | "Nhập tên vai trò" |
| `permissions/schemas` | "Action / Subject is required" | "Nhập hành động" / "Nhập đối tượng" |
| `masterShift/schemas` | "Date / Title / Start time / End time is required" | "Chọn ngày" / "Nhập tên ca" / "Chọn giờ bắt đầu" / "Chọn giờ kết thúc" |
| `subShift/schemas`, `taskTemplate/schemas` | "Title is required" | "Nhập tên khung" / "Nhập tên việc" |

**Dead code:** delete `src/app/(auth)/login/loginForm.tsx`. It holds English ("Login", "Or continue
with", …), but nothing imports it; the login page renders `features/auth/components/LoginForm`.

**Fallback error toast:** when the API sends no message (network error, 5xx without a body), `useAppMutation` showed axios's English text ("Network Error", "Request failed with status code 500"). It now shows "Có lỗi xảy ra, vui lòng thử lại".

**Wording:** the change-password failure fallback "Đổi mật khẩu thất bại" → "Đổi mật khẩu không thành công", like login and logout.

**Punctuation:** "Đổi mật khẩu thành công!" → "Đổi mật khẩu thành công", to match the other toasts
(#38 review).

Out of scope:
- Backend error messages. The UI shows whatever the API sends; mapping them belongs to the
  `api-error-handling` spec.
- The permission simulator's admin-only result text.
- Removing a person in the Lịch tab (`useUnassign`) shows no toast today; adding one is a UX change, not copy (note for Blaise).
- English labels and buttons on the Admin screens (Người dùng, Vai trò, Danh mục quyền forms and lists) — follow-up backlog item (note for Blaise).
- `masterShift` mutation hooks and the masterShift / subShift / taskTemplate form schemas have no consumers yet; translated anyway, so nothing English is left.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
<!-- none: copy only (skip_specs) -->

## Impact

- `src/features/auth/context/AuthContext.tsx`, `auth/schemas/auth.schema.ts`.
- `src/lib/hooks/common/useAppMutation.ts` (fallback error text only).
- `src/features/{assignment,masterShift,branch,users,roles,permissions}/hooks/*Mutations.ts`.
- `src/features/{branch,users,roles,permissions,masterShift,subShift,taskTemplate}/**/schema*.ts`.
- Delete `src/app/(auth)/login/loginForm.tsx`.
- No API change. Closes backlog B21.
