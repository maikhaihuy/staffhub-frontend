# icon-action-buttons Specification

## Purpose
Icon-only action buttons (edit, delete, options, copy) have a Vietnamese accessible name and tooltip, destructive ones are red and ask for a Vietnamese confirmation.
## Requirements
### Requirement: Icon-only buttons have a name and a tooltip
Every icon-only button SHALL have a Vietnamese accessible name. Icon-only row actions (edit,
delete, permissions), the khung / loại ca "…" menus and the copy-password button SHALL also:
- carry the row's name in their accessible name when they act on a list row, e.g. "Sửa Nguyễn
  Văn A";
- show a short Vietnamese tooltip ("Sửa", "Xoá", "Tuỳ chọn", "Phân quyền", "Sao chép") on mouse
  hover and on keyboard focus.

A menu button's tooltip SHALL NOT reappear just because focus returns to it when its menu closes.

#### Scenario: Employee row actions
- **WHEN** an Admin on `/employees` reads the row of employee "Nguyễn Văn A" with a screen reader
- **THEN** its buttons are announced "Sửa Nguyễn Văn A" and "Xoá Nguyễn Văn A", not "button"

#### Scenario: Tooltip on focus
- **WHEN** an Admin tabs onto a row's delete button
- **THEN** the tooltip "Xoá" is shown

#### Scenario: Khung menu
- **WHEN** an Admin focuses the "…" button of a khung on `/shifts/[id]`
- **THEN** it is announced "Tuỳ chọn khung <tên khung>" and the tooltip "Tuỳ chọn" is shown, and
  pressing it still opens the menu

### Requirement: Delete looks different from edit
Icon-only delete buttons SHALL use the destructive (red) colour, so they cannot be mistaken for
the edit button next to them. A delete that is not allowed SHALL stay disabled and explain why in
Vietnamese.

#### Scenario: Delete is red
- **WHEN** an Admin views a row on `/employees`, `/users`, `/branches`, `/permissions`, `/roles` or
  `/shifts`
- **THEN** the delete icon is red and the edit icon is not

#### Scenario: System role
- **WHEN** an Admin hovers the disabled delete of a system role on `/roles`
- **THEN** the tooltip reads "Vai trò hệ thống không xoá được"

### Requirement: Delete confirmations are Vietnamese
Deleting a role, user, branch or permission SHALL ask for confirmation in Vietnamese, naming the
item, e.g. `Xoá vai trò "Quản lý"?`.

#### Scenario: Delete a branch
- **WHEN** an Admin presses delete on branch "Chi nhánh Dev"
- **THEN** the confirmation reads `Xoá chi nhánh "Chi nhánh Dev"?`

