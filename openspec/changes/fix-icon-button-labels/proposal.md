## Why

QA found (issue #39, QA-2026-11-29-4, polish) that icon-only buttons have no accessible name and
no tooltip. Screen readers announce just "button", and on `/employees` the delete button sits right
next to edit and looks alike: during testing, delete was clicked instead of edit, and only the
native `confirm()` caught it. A scan of `src/` finds 15 such buttons:

| Page / component | Buttons |
|---|---|
| `/employees`, `/users`, `/branches`, `/permissions` | edit ✎, delete 🗑 per row |
| `/roles` | permissions 🛡 (English `title`), edit ✎, delete 🗑 (system roles: disabled, English tooltip) |
| `/shifts` | delete 🗑 per template |
| `/shifts/[id]` header | "…" menu |
| `/shifts/[id]` khung row (`sub-shift-template-section`) | "…" menu |
| `/shifts/[id]` › Sửa khung › Việc cần làm (`task-template-section`) | delete 🗑 per task |

The delete confirmations on `/roles`, `/users`, `/branches` and `/permissions` are also English
("Delete role …?").

## What Changes

Design approved by Huy (2026-12-05): label + tooltip + red delete.

- New shared `IconButton`:
  - an accessible name that includes the row ("Sửa Nguyễn Văn A", "Xoá Chi nhánh Dev");
  - a short tooltip on hover and keyboard focus ("Sửa", "Xoá", "Tuỳ chọn", "Phân quyền");
  - same size as today.
- Delete buttons use the red destructive colour, so they no longer look like edit.
- Every button in the table above uses `IconButton`.
- `/roles` system-role delete stays disabled. Its tooltip becomes "Vai trò hệ thống không xoá được".
- English delete confirmations become Vietnamese: `Xoá vai trò "…"?`, `Xoá người dùng "…"?`,
  `Xoá chi nhánh "…"?`, `Xoá quyền "…"?`. This matches the existing `Xoá nhân viên "…"?`.

Out of scope:
- Icon links that already have a `title` (`/shifts` "Xem trong lịch làm việc" / "Xem chi tiết").
- Replacing `window.confirm` with a dialog.
- Pagination keyboard access (separate note to Blaise).

## Capabilities

### New Capabilities
- `icon-action-buttons`: icon-only action buttons have a Vietnamese accessible name, a tooltip,
  and delete is visually distinct.

### Modified Capabilities
<!-- none -->

## Impact

- New `src/components/shared/icon-button.tsx`.
- Edited pages:
  - `src/app/(dashboard)/{employees,users,branches,permissions,roles,shifts}/page.tsx`
  - `src/app/(dashboard)/shifts/[id]/page.tsx`
  - `src/features/subShiftTemplate/components/sub-shift-template-section.tsx`
  - `src/features/taskTemplate/components/task-template-section.tsx`
- `task-template-section.tsx` is also touched by PR #54 (#38, "Add" → "Thêm"), in a different
  hunk. Whichever merges second rebases.
- No API change. Fixes GitHub issue #39.
