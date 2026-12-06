# Review: schedule-warnings (P3-FE)

## spec-reviewer: gaps found → fixed

| Finding | Severity | Fix |
|---|---|---|
| Counter was red and showed ⚠ for **any** khung warning, not only `UNDER_HEADCOUNT` (D5) | medium | Counter is red only for `UNDER_HEADCOUNT`; other warnings get a separate red ⚠ button beside it (the cell's tooltip trigger). D5 updated |
| After a failed refetch React Query keeps the old data, so the grid markers and the publish count stayed stale while the panel showed the error | low | `warningsData = error ? undefined : data` feeds the panel, the markers and the publish dialog |
| D2 listed a `byDate` map; the code uses `groupByDate()` | low | D2 updated |

## code-reviewer: fix first → fixed

| Finding | Severity | Fix |
|---|---|---|
| Focusable tooltip spans inside the khung `role="button"`: Enter/Space bubbled up and opened the assign picker; a bare `span` with `aria-description` was badly announced | major | Triggers are real `<button type="button">` with `onClick`/`onKeyDown` stopped. ⚠ has `aria-label` "N cảnh báo khung …"; a flagged read-only chip is a button. Radix's open tooltip is their description. `aria-description` removed (this also fixes the double reading) |
| Counter red for any warning | minor | Same as the spec finding above |
| Stale markers after a failed refetch | minor | Same as the spec finding above |
| Messages read twice (`aria-description` plus Radix `aria-describedby`) | minor | `aria-description` removed |
| `jumpToWarning`: earlier timers not cleared, so quick taps cut a highlight short | minor | Single module-level flash; a new jump clears the previous timer and ring |
| Coverage, branch config and employee edits on other screens don't invalidate the warnings (1 min `staleTime`) | minor | `staleTime: 0` on `useGetWeekValidation`: refetched on every visit to `/rosters` |

Not changed: the whole cell being `role="button"` with interactive children predates this change (P2-FE). Splitting out a separate assign button is a later refactor.

## Checks
`pnpm exec tsc --noEmit` passes and `pnpm lint` reports no warnings or errors (after the fixes). React hook order in `WeekBody` was confirmed by code-reviewer. The dev server was not running, so the visual check is left to manual QA §4.
