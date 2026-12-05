## Context

`src/app/(dashboard)/layout.tsx` renders `SidebarProvider > AppSidebar + SidebarInset > main` and
no `SidebarTrigger`. The shadcn `Sidebar` already switches to a `Sheet` below 768px
(`useIsMobile`, `openMobile`), so the sheet exists and is just never opened.
`NavMain` puts a plain `<a>` inside `SidebarMenuButton`, so only the text is a link. Each click
also reloads the whole page.
`findRouteByPath` matches exact paths in `GENERAL_ROUTES` and `ADMIN_ROUTES` only, so it can't name
`/my-availabilities/1` or any manager page.

Design approved by Huy on 2026-12-05 (option A, header + menu).

## Goals / Non-Goals

**Goals:** every page can reach every allowed page at 390px; one shared top bar; no change to which
entries each role sees.

**Non-Goals:**
- the Staff 4-tab bottom bar (it needs a brief; it changes the page structure);
- the "Tổng quan" placeholder (#21);
- breadcrumbs (`app-breadcrum.tsx` stays unused).

## Decisions

1. **New `AppHeader` inside `SidebarInset`.**
   - `sticky top-0 z-10 flex h-12 items-center gap-2 border-b bg-background px-4`.
   - The content `main` gets `isolate`, so sticky grid and table cells (`z-10`/`z-20`) stack inside
     it and never draw over the bar when the page scrolls (code review).
   - Content: `SidebarTrigger` with `aria-label="Mở menu"` at `size-10` (40px) on phones, `size-7`
     from `md`, since it is the only way to change page on a phone; then the page name (`text-sm
     font-medium`, truncated).
   - The shadcn sr-only text "Toggle Sidebar" is overridden by the aria-label. That file itself is
     left alone, because #38 covers the shadcn English strings.
   - *Alternative*: a separate mobile-only header. Rejected: one bar on all widths is simpler and
     gives desktop the collapse button it also lacks.
2. **Page name: `findRouteByPrefix(pathname)`.**
   - A new helper over `GENERAL_ROUTES`, `MANAGER_ROUTES` and `ADMIN_ROUTES`.
   - It returns the entry with the longest path that equals the pathname or prefixes it at a `/`
     boundary. `/` matches only `/`.
   - `findRouteByPath` is kept unchanged for its existing callers.
3. **`NavMain` rows.**
   - `SidebarMenuButton asChild isActive` wraps a `next/link` `Link`, so the whole row is the link,
     navigation is client-side, and the active entry is highlighted.
   - Active = the same longest-prefix entry as in Decision 2.
   - On click, `setOpenMobile(false)` closes the sheet on phones; on desktop the call does nothing.
4. **Content column: `grid-cols-1 min-w-0` on the layout's `main`.**
   - The `main` is a CSS grid with no column template, so its one implicit column is `auto` and
     grows to the widest child. At 390px `/my-calendars` became 930px wide, and with the page
     scrolled sideways the new top bar was off screen.
   - `grid-cols-1` is `minmax(0, 1fr)`, so every page is held to the screen width, and wide
     grids scroll inside their own `overflow-x-auto` frame.
   - This fixes all pages at once; the per-page `min-w-0` from #46 stays and is harmless.
5. **Sheet title.** shadcn's sr-only sheet title says "Sidebar", inside `ui/sidebar.tsx`. Not
   changed here; it is listed in #38.

## Sketch (390px)

```
┌──────────────────────────────┐
│ ☰  Đăng ký ca                │  sticky, h-12, border-b
├──────────────────────────────┤
│  page content                │
```
☰ opens the sheet from the left (the existing `AppSidebar` content and user footer). Tapping an
entry navigates and closes it.

## Risks / Trade-offs

- [Employee sees "Quản trị › Chi nhánh"] → the existing `read branches` gate lets Staff see that
  entry, on desktop too. Not changed here: menu filtering is out of scope. Reported to Huy for
  Blaise.

- [Client-side navigation instead of full reloads] → pages that relied on a reload to reset their
  state could keep old state. The dashboard pages read their data through React Query, so this is
  low risk. QA checks the main staff pages (task 3.x).
- [The bar takes 48px of height on phones] → accepted; it is the only way to the menu.
