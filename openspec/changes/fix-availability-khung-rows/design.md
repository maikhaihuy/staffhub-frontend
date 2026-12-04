## Context

See proposal.md (Why). `WeeklyPeriodGrid` (`src/components/schedule/weekly-period-grid.tsx`) is
shared by three screens: Bản biểu (`/my-calendars`), Bản ký (`/my-shift-history`) and Đăng ký ca
(`/my-availabilities/[id]`). It hard-codes its rows to `PERIODS` (3 UTC-hour bands) and each block
says which bands it covers (`periods: Period[]`, from `getPeriodsForRange`). Overlapping blocks are
spread into lanes by `assignLanes`. Đăng ký ca builds its blocks in `scheduleTable.tsx` from
`masterShift.subShifts` (every khung of the day, P2a), in whatever order the backend returns.

Design approved by Huy (option A, mockup in the conversation of 2026-12-05):

```
                     Thứ Hai 14/12       Thứ Ba 15/12   …
┌──────────────────┬──────────────────┬──────────────────┐
│ Sáng             │ ◷ Đăng ký        │ ✓ Đã được xếp ca │
│ 08:00 – 12:00    │                  │                  │
├──────────────────┼──────────────────┼──────────────────┤
│ Trưa             │ ◷ Chờ xếp ca     │ [ Đăng ký ]      │
│ 12:00 – 16:00    │ [ Huỷ đăng ký ]  │                  │
├──────────────────┼──────────────────┼──────────────────┤
│ Tối              │ [ Đăng ký ]      │   Nghỉ           │
│ 16:00 – 21:30    │                  │                  │
└──────────────────┴──────────────────┴──────────────────┘
~390px: same horizontal scroll as today, sticky row labels, auto-scroll to today.
```

States: loading / branch empty are handled by `page.tsx` and unchanged; a week with no opened day
falls back to the 3 default bands, empty (no error).

## Goals / Non-Goals

**Goals:** each khung in its own row on Đăng ký ca; no truncated times; start-time order; zero
visual change on Bản biểu and Bản ký.

**Non-Goals:** changing the default period boundaries; khung rows on Bản biểu / Bản ký (their
blocks are assigned shifts that may legitimately span bands); per-branch period config; any API
change.

## Decisions

1. **Optional `rows` prop on the grid, default `PERIODS`.** `rows?: { id: string; label: string;
   sublabel?: string }[]`. The block field `periods` is widened from `Period[]` to `string[]` (row
   ids); existing callers keep passing `Period` ids, which are the default rows' ids, so they need
   no edit. Row count everywhere (`gridTemplateRows`, label column, background cells, nested
   per-day grid, `periodRowRange`) reads from the resolved rows instead of `PERIODS`.
   *Alternative rejected:* a separate grid component for Đăng ký ca — violates the
   `weekly-shift-period-layout` "same shared grid" requirement and duplicates the today/sticky/
   scroll logic. A block whose ids match no row is skipped (previously it got an `Infinity` row
   range and was mis-placed); unreachable on all three screens today. *Alternative rejected:* moving the band boundaries to 0–12/12–16/16–24 (option B)
   — fixes only today's template; any template change brings the bug back.

2. **Khung key = title + start `HH:mm` + end `HH:mm`.** Computed with `getTime()` (floating
   wall-clock). Rows = distinct keys across all opened days in the week, sorted by start, end,
   title. Two templates with an identical khung share a row; a khung with the same title but other
   times gets its own row (labelled with its own time, so it is never ambiguous). If two cards
   ever land on the same day+row (two templates opened the same day with the same khung), the
   existing lane logic places them side by side — no change needed.

3. **Time range only in the row label.** `AvailabilityItem` drops the time from its badge. With
   a registration, the badge shows the status icon + the existing status label ("Đã đăng ký, chờ
   xếp ca" / "Đã được xếp ca" / "Đã hủy", allowed to wrap) — the labels the
   `employee-availability-registration` spec already requires; without one, only the "Đăng ký"
   button (or Nghỉ / Đóng cửa) is shown. The duplicated status text under the badge goes away.
   This is what makes the card fit the 112px minimum column. `ShiftBlock` title is kept as the khung title for
   screen-reader context ("Tối") — visually small, and required by the ShiftBlock spec.

4. **Sort sub-shifts by `startTime` before building blocks**, so DOM order = visual order.

## Risks / Trade-offs

- [A Manager edits a single day's khung times (not the template)] → that day's khung gets its own
  row; the week shows an extra row. Acceptable and honest; mostly-empty rows are rare.
- [Badge without time looks emptier] → status word ("Đăng ký" / "Chờ xếp ca" / "Đã xếp ca")
  fills it; time is one glance left in the sticky label.
- [Widening `periods` to `string[]` loses type-checking of band ids on Bản biểu / Bản ký] → they
  build the field via `getPeriodsForRange`, which still returns `Period[]`; minor.

## Migration Plan

Frontend-only; no data or API migration. Rollback = revert the PR.
