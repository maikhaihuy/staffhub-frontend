## Why

QA found (issue #38, QA-2026-11-29-3, polish) English UI text in an app whose copy must be
Vietnamese:
- the "Add" button in the khung's Việc cần làm row;
- the screen-reader name "Close" on every dialog's close button;
- the login toasts "Login successful!" and "Login failed".

The #36 review found more English text read to screen readers in the same shadcn components:
- the phone menu sheet ("Sidebar", "Displays the mobile sidebar.");
- the sidebar toggle and rail ("Toggle Sidebar").

The pagination buttons are also English, and wrong: "Trang đầu" and "Trang cuối" are both
announced as "Go to next page". Pagination is used on the Nhân viên, Người dùng, Chi nhánh, Vai trò
and Danh mục quyền lists.

## What Changes

Copy only; no behaviour or layout change.

| Where | Before | After |
|---|---|---|
| `/shifts/[id]` › Sửa khung › Việc cần làm | "Add" | "Thêm" |
| Dialog and sheet close button (sr-only) | "Close" | "Đóng" |
| Login success toast | "Login successful!" | "Đăng nhập thành công" |
| Login failure toast, when the API sends no message | "Login failed" | "Đăng nhập không thành công" |
| Phone menu sheet title / description (sr-only) | "Sidebar" / "Displays the mobile sidebar." | "Menu" / "Chọn trang bạn muốn mở" |
| Sidebar toggle (sr-only) and rail (`aria-label`, `title`) | "Toggle Sidebar" | "Mở hoặc thu gọn menu" |
| Pagination First / Previous / Next / Last | "Go to next page" ×3, "Go to previous page" | "Trang đầu" / "Trang trước" / "Trang sau" / "Trang cuối" |
| Pagination ellipsis (sr-only) | "More pages" | "Các trang khác" |
| Pagination landmark (`nav` `aria-label`) | "pagination" | "Phân trang" |

Out of scope:
- The other English toasts (register, logout and the rest of the app) belong to backlog **B21**,
  the next item.
- `breadcrumb` ("More") and `spinner` ("Loading") are not used by any page.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
<!-- none: copy only (skip_specs) -->

## Impact

- Code:
  - `src/features/taskTemplate/components/task-template-section.tsx`
  - `src/features/auth/context/AuthContext.tsx` (login toasts only)
  - `src/components/ui/dialog.tsx`, `sheet.tsx`, `sidebar.tsx`, `pagination.tsx`
- The shadcn files are edited in place, so a future `shadcn add --overwrite` would bring the
  English text back. Each edited shadcn file starts with a short comment saying so.
- No API change. Fixes GitHub issue #38.
