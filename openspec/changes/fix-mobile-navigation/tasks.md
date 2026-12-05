## 1. Route lookup

- [ ] 1.1 Add `findRouteByPrefix(pathname)` to `src/lib/utils/routeHelpers.ts` (GENERAL + MANAGER + ADMIN routes, longest prefix at a `/` boundary, `/` only for `/`)

## 2. Shell

- [ ] 2.1 Add `src/components/app-header.tsx`: sticky bar with `SidebarTrigger` (`aria-label="Mở menu"`) and the current page name
- [ ] 2.2 Render `AppHeader` at the top of `SidebarInset` in `src/app/(dashboard)/layout.tsx`
- [ ] 2.3 `NavMain`: `SidebarMenuButton asChild isActive` around `next/link`; close the mobile sheet on click
- [ ] 2.4 `tsc --noEmit` and `pnpm lint` clean

## 3. Manual QA checklist (Quin)

- [ ] 3.1 390px, Employee `0900000001`: top bar shows ☰ and "Tổng quan"; ☰ opens the sheet with general entries only and the user footer; choose "Xem lịch ca" → `/my-calendars` opens, sheet closed, bar shows "Xem lịch ca", no full reload (Network: no document request)
- [ ] 3.2 390px: open `/my-availabilities/1` → bar shows "Đăng ký ca"; scroll down → bar stays; sheet closes on tap outside and on Escape
- [ ] 3.3 390px, Manager `0900000009`: sheet shows the "Quản lý" group; "Lịch làm việc" opens `/rosters`
- [ ] 3.4 1280px, Admin: sidebar shown; ☰ collapses to icons and expands again; the active entry is highlighted; tapping a row's icon navigates
- [ ] 3.5 Accessibility tree: the menu button is named "Mở menu"; no page horizontal scroll at 390px
