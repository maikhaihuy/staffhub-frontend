## Context

`/rosters` (`week-screen.tsx` → `WeekBody` → tabs Lịch / Đăng ký) renders `RosterGrid` from
`GET /schedules/weeks/:weekStart`. Every write on the screen calls `useRefreshWeek`, which invalidates
`queryKeys.weekSchedule.all()` (`["weekSchedule"]`), plus assignments, master shifts and availability.
The `KhungCell` counter is amber when `count < requiredHeadcount`.

Backend P3 (#72) adds `GET /schedules/weeks/:weekStart/validation?branchId=`
(`@RequirePermissions generate master-shifts`, branch-scoped like the week). It returns
`ScheduleWarning[]` = `{ level: 'hard', code, date: 'YYYY-MM-DD', subShiftId?, employeeId?, from?, to?, message }`,
sorted by date then khung start. It returns `[]` for a week that is not opened, and no warnings for
closed days or khung. There are 8 codes (see the brief).

## Goals / Non-Goals

**Goals:** show every warning in one list and on the grid; keep them fresh after each change; make
the counter honest; mention the count when publishing.

**Non-Goals:** soft rules, blocking publish, picker hints (Q3), warnings on Tab Đăng ký or for staff,
re-implementing any rule on the frontend.

## Decisions

### D1 Query under the week's key prefix
Use `queryKeys.weekSchedule.validation(branchId, weekStart)` =
`["weekSchedule", "validation", branchId, weekStart]`. Because it shares the `["weekSchedule"]` prefix,
the existing `useRefreshWeek` invalidates it after every write, so no mutation changes. It is a
separate query from the week, so a validation failure never hides the grid. Only enabled when the
week has opened days (a not-opened week returns `[]` anyway; this saves a request).

### D2 Index once, look up per cell
`utils/warnings.ts` → `indexWarnings(warnings)` returns:
- `byKhung: Map<subShiftId, ScheduleWarning[]>`: every warning with a `subShiftId`. Drives the cell
  border and the cell tooltip.
- `underHeadcount: Set<subShiftId>`: drives the counter colour.
- `byChip: Map<"subShiftId:employeeId", ScheduleWarning[]>`: warnings with both ids.
- `maxKhung: Map<"date:employeeId", ScheduleWarning[]>`: `MAX_KHUNG_PER_DAY`. A chip is red if either
  map has it.
- `coverageByDate: Map<date, ScheduleWarning[]>`: `UNDER_COVERAGE`, rendered under the day label as
  `HH:mm–HH:mm` via `getTime()`; `to` is exclusive and shown as is.
- The panel groups by date with `groupByDate(warnings)` (API order kept).

`RosterGrid` gets `warnings?: WarningIndex`. When it is undefined (loading or error), no markers are
drawn and the counter is neutral.

### D3 Layout
```
≥1024px (lg)                                         390px
┌──────────────────────────────┬──────────────┐      ┌───────────────────────────┐
│ [Lịch] [Đăng ký]             │ ⚠ 3 cảnh báo │      │ ⚠ 3 cảnh báo          ▾   │ ← collapsed by default,
│ ┌────┬──────────┬──────────┐ │ T2 07/12     │      ├───────────────────────────┤   tap to open the list
│ │T2  │ An       │ ┃Em┃      │ │ • Thiếu người│      │ T2 07/12                  │
│ │10–12│  1/1    │ ┃1/2┃ red│ │   giờ cao …  │      │ • Thiếu người giờ cao …   │
│ │(red)│         │  border  │ │ T3 08/12     │      └───────────────────────────┘
│ ├────┼──────────┼──────────┤ │ • Chưa đăng  │      ┌──────┬────────┬───────     (grid scrolls sideways
│ │T3  │ …        │          │ │   ký: Em …   │      │ T2   │ An     │ …           inside its frame, as today)
│ └────┴──────────┴──────────┘ │ (sticky top) │      │10–12 │ 1/1    │
│ hours footer                 │              │      └──────┴────────┴───────
└──────────────────────────────┴──────────────┘
```
- On desktop the panel is `lg:grid-cols-[minmax(0,1fr)_18rem]` with `sticky top-…`, scrolling inside
  when it is long.
- On a phone a `Collapsible` sits above the grid. The trigger shows the count, red when > 0.
- Item = a `button` showing the message. Activating it calls `scrollIntoView({ block: "center",
  inline: "center" })` on `#khung-<subShiftId>` (or `#day-<date>`) and sets a 1.5 s ring highlight
  (`ring-2 ring-destructive`). The phone panel stays open after a
  tap, so the manager can step through the items.
- Panel states: loading (3 skeleton lines), error ("Không tải được cảnh báo." + Thử lại), empty
  ("Không có cảnh báo", muted, with a check icon), list.

### D4 Markers and tooltips
- Cell: `border-destructive` instead of `border-transparent`. The cell keeps its click-to-assign.
- Chip: `bg-destructive/15 text-destructive` instead of `bg-primary/10`.
- Day line: red `text-xs` under the day label.
- Tooltip (`components/ui/tooltip`) on the red counter / the chip label / the day line, listing the
  messages. Radix tooltips open on hover and keyboard focus, not on touch, so on a phone the messages
  are read in the panel (always above the grid), and tapping an item jumps to its cell. This is a small
  deviation from the brief's "tooltip / tap shows the message": adding a popover needs a new dependency
  (`@radix-ui/react-popover`) and would compete with the cell's tap-to-assign. Each marked element also
  gets `aria-description` with the messages for screen readers.

### D5 Counter
`under` (amber, own numbers) is removed. The counter is red only when
`underHeadcount.has(khung.id)`. A khung with any warning also gets a small red ⚠ icon next to the
counter: it is focusable and is the trigger for the cell's tooltip, so the counter's colour keeps one
meaning. While validation is loading or failed it is neutral. The amber cell
background goes too, because the red border now marks a khung with any warning.

### D6 Publish dialog
`WeekHeader` → `PublishWeekButton` gets `warningCount?: number`. When it is > 0 the description becomes
"Nhân viên sẽ thấy lịch ngay. Còn N cảnh báo đỏ." with the second sentence in `text-destructive`. When
it is unknown (loading or failed) nothing is added. The Chốt lịch button is unchanged.

## Risks / Trade-offs

- [Two requests per refresh] Every write refetches both the week and the validation. Both are small,
  and the screen already refetches the whole week (P2-FE Decision 2).
- [Stale markers between a write and the refetch] For a moment the markers belong to the old state.
  Acceptable; same as the counters today.
- [Leave / ABSENT not considered] Backend limit B25; the panel shows what the API returns.
- [Phone tooltips] See D4. If managers want tap-to-read on the grid itself, add a popover later.

## Migration Plan

Frontend only, after backend #72 (already on `develop`, re-seed DEV for the QĐ-39 config). Rollback =
revert.
