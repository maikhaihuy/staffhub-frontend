## 1. Route lookup

- [x] 1.1 Add `findRouteByPrefix(pathname)` to `src/lib/utils/routeHelpers.ts` (GENERAL + MANAGER + ADMIN routes, longest prefix at a `/` boundary, `/` only for `/`)

## 2. Shell

- [x] 2.1 Add `src/components/app-header.tsx`: sticky bar with `SidebarTrigger` (`aria-label="Mở menu"`) and the current page name
- [x] 2.2 Render `AppHeader` at the top of `SidebarInset` in `src/app/(dashboard)/layout.tsx`
- [x] 2.3 `NavMain`: `SidebarMenuButton asChild isActive` around `next/link`; close the mobile sheet on click
- [x] 2.4 Layout `main`: `grid-cols-1 min-w-0` so pages fit 390px (found in smoke test)
- [x] 2.5 Review fixes: `isolate` on the content `main`; menu button 40px on phones
- [x] 2.6 `tsc --noEmit` and `pnpm lint` clean

## 3. Manual QA checklist (Quin)

- [x] 3.1 390px, Employee `0900000001`: top bar shows ☰ and "Tổng quan"; ☰ opens the sheet with the same entries as the desktop sidebar (no "Quản lý" group) and the user footer; choose "Xem lịch ca" → `/my-calendars` opens, sheet closed, bar shows "Xem lịch ca", no full reload (Network: no document request)
- [x] 3.2 390px: open `/my-availabilities/1` → bar shows "Đăng ký ca"; scroll down → bar stays and the week grid's first column slides under it, not over it (also on `/my-calendars`); menu button about 40×40px; sheet closes on tap outside and on Escape
- [x] 3.3 390px, Manager `0900000009`: sheet shows the "Quản lý" group; "Lịch làm việc" opens `/rosters`
- [x] 3.4 1280px, Admin: sidebar shown; ☰ collapses to icons and expands again; the active entry is highlighted; tapping a row's icon navigates
- [x] 3.5 Accessibility tree: the menu button is named "Mở menu"; no page horizontal scroll at 390px on `/my-calendars`, `/my-availabilities/1`, `/rosters` (the week grid scrolls inside its frame)

QA passed 2026-12-06 (Quin): `staffhub-docs/qa/2026-12-06-prs-52-53-54-and-p2b.md`.
