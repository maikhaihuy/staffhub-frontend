# Review — fix-mobile-navigation (#36)

Reviewed 2026-12-05 on `bugfix/mobile-navigation` (commits 3073ca5, 19e6494).

## spec-reviewer — verdict: matches

| Severity | Finding | Resolution |
|---|---|---|
| low | Untracked `.playwright-mcp/` smoke-test output | Deleted; never committed |
| info | `shrink-0` and `-ml-1` on the bar are not in the design | Layout tweaks only; no action |

## code-reviewer — verdict: fix first → fixed

| Severity | Finding | Resolution |
|---|---|---|
| major | Sticky grid/table cells (`z-10`/`z-20`) draw over the `sticky z-10` bar when the page scrolls | **Fixed**: `isolate` on the content `main` (design D1). Checked at 390px on `/my-calendars`: after scrolling, the bar is on top at the grid's first column |
| major | Menu button is 28px, the only way to change page on a phone | **Fixed**: `size-10` (40px) on phones, `md:size-7` on desktop |
| minor | The phone sheet's screen-reader title/description are English ("Sidebar", "Displays the mobile sidebar.") in `ui/sidebar.tsx` | Deferred to #38 (English shadcn strings), as design D5 says |
| minor | `/schedules` has no nav entry, so the bar shows no page name there | Accepted: the spec allows no name; `/availabilities` only redirects |
| minor | `findRouteByPath` defaults to GENERAL + ADMIN routes, `findRouteByPrefix` to all three | Accepted: `findRouteByPath`'s only caller is the unused `app-breadcrum.tsx`; left unchanged per design D2 |

Checked OK by the reviewer: menu filtering unchanged, prefix matching (`/permissions` ≠
`/permission-simulator`), hydration, and `grid-cols-1` on other pages (every wide area already
scrolls in its own `overflow-x-auto` frame).
