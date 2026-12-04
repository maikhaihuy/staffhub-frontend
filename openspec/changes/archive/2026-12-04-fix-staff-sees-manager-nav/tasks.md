# Tasks

## 1. Gates
- [x] 1.1 `src/constants/routes.ts`: `/availabilities` → `{ action: 'create', subject: 'assignments' }`; `/employees` → `{ action: 'update', subject: 'employees' }`; update the group comments
- [x] 1.2 `availabilities/page.tsx` (both `RequireAbility`) and `employees/page.tsx`: same pairs
- [x] 1.3 grep: no `read availability` / `read employees` gate left in `src/`

## 2. Verify
- [x] 2.1 `tsc --noEmit` passes
- [x] 2.2 `pnpm lint` passes (re-run on `develop` @ `90e7bed`, 2026-12-04: no warnings or errors)
- [ ] 2.3 Manual (QA), seeded data (not yet run as a dedicated pass — QA 2026-11-29 ran on the fix branch but tested P1):
  - Log in as the dev Employee (`DEV_EMPLOYEE_PHONE`, default `0900000001`): sidebar shows no
    "Ca đăng ký" and no "Nhân viên"; opening `/availabilities` and `/employees` directly shows
    "Không có quyền truy cập"; "Đăng ký ca" (`/my-availabilities`) still works.
  - Log in as a Manager: both entries visible; `/availabilities` lists registrations and "Xếp ca"
    creates an assignment (`POST /assignments` 201); `/employees` lists the branch's employees.
  - Log in as Admin: both entries visible and both pages render.
