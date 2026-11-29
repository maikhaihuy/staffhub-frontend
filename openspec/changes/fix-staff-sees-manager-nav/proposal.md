# Proposal

## Why

Backlog B15: the `/availabilities` ("Ca đăng ký") and `/employees` ("Nhân viên") nav entries and
page guards check `read`, which the Employee role also holds, so a Staff user sees Manager/Admin
menu items and can open both pages (their data is still row-scoped server-side).

The backlog suggests the P1-FE fix (gate on `update`). That works for `employees` (Manager and
Admin hold `update`, Employee only `read`), but **not** for `availability`: in the backend seed
Employee holds `create/read/update/delete` on its own availability rows while Manager holds only
`read`. Gating on `update availability` would keep the entry visible to Staff and hide it from
Managers.

## What Changes

- `/availabilities` nav entry and page guard → `create` `assignments`. Assigning a registration
  (`useCreateAssignment`) is the page's own write action; Manager holds branch-scoped CRUD on
  `assignments`, Employee holds only `read`/`check-in`/`check-out` on its own.
- `/employees` nav entry and page guard → `update` `employees`.
- No backend or API change.

## Impact

- Staff: no longer see "Ca đăng ký" or "Nhân viên"; opening either URL shows "Không có quyền truy
  cập".
- Manager, Admin: unchanged.
- Spec: `page-level-authorization` gains one requirement.
