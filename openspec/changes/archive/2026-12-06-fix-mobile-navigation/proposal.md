## Why

QA found (issue #36, QA-2026-11-29-1, major) that below 768px wide there is no way to move
between pages: no header, no menu button, and no sidebar in the page. Staff use the app on their
phones (Staff screens are mobile-first), so they can only change pages by typing a URL.

Root cause: the dashboard layout renders the shadcn sidebar but no trigger for it. Below 768px
the sidebar becomes a slide-out sheet that starts closed, and nothing on the page opens it.

The grey placeholder cards QA saw on the home page are the unbuilt "Tổng quan" page (issue #21),
not a loading failure. They are out of scope here.

## What Changes

- Every dashboard page gets a sticky top bar with a menu button and the current page's name.
- Below 768px the menu button opens the existing sidebar as a slide-out sheet, with the same
  entries the user sees on desktop. Choosing a page navigates and closes the sheet.
- At 768px and wider, the same button collapses or expands the sidebar to icons, and the bar shows
  the page name.
- A whole sidebar row is the link, not just its text, and navigation stays in the app (no full
  page reload).
- The menu button has a Vietnamese accessible name ("Mở menu").
- Pages no longer scroll sideways as a whole at 390px: the dashboard content column is limited to
  the screen width, so wide content (the week grid on `/my-calendars`) scrolls inside its own
  frame. Found while testing this fix; same cause as the overflow fixed for "Đăng ký ca" in #46.

The Staff 4-tab bottom bar described in `CLAUDE.md` (Lịch ca / Nhiệm vụ / Thu nhập / Cá nhân)
is not part of this fix. It changes the page structure and needs its own brief (note to Blaise).

## Capabilities

### New Capabilities
- `app-navigation-shell`: the dashboard's top bar and the menu that reaches every page the user
  may open, on phones and on desktop.

### Modified Capabilities
<!-- none -->

## Impact

- Code: `src/app/(dashboard)/layout.tsx`, a new `src/components/app-header.tsx`,
  `src/components/nav-main.tsx`, `src/lib/utils/routeHelpers.ts`.
- No API changes. Menu entries and their permission filtering are unchanged.
- Fixes GitHub issue #36.
