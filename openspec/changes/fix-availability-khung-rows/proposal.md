## Why

QA found (issue #46, QA-2026-12-04-2, major) that on "Đăng ký ca" (`/my-availabilities/[id]`) the
Tối khung card is drawn in the Trưa row, the Tối row looks empty, the cards are squeezed into two
narrow lanes and their times are cut ("00 - 21"). A staff member can easily press "Đăng ký" on the
wrong khung.

Root cause: the shared `WeeklyPeriodGrid` places blocks into 3 **fixed hour bands** (Sáng 0–12,
Trưa 12–18, Tối 18–24, `components/schedule/periods.ts`). The shop's real template is Sáng 8–12,
Trưa 12–16, Tối 16–21:30, so Tối (starting 16:00) overlaps the Trưa band, spans two rows and gets
pushed into a second lane next to Trưa. Sub-shifts are also rendered in backend order (Sáng, Tối,
Trưa) instead of by start time. Now that a day opened from a template carries every khung as a
sub-shift (P2a), the khung itself — not an hour band — is the natural row on this screen.

## What Changes

- `WeeklyPeriodGrid` accepts an optional `rows` prop (id + label + optional sub-label). When
  omitted it keeps the 3 period bands, so Bản biểu (`/my-calendars`) and Bản ký
  (`/my-shift-history`) are unchanged.
- "Đăng ký ca" builds its rows from the khung in the displayed week: one row per distinct khung
  (title + start + end), sorted by start time, labelled with the khung title and its time range
  ("Tối" / "16:00 – 21:30"). Each khung card is placed in its own row — never spanning, one lane.
- The time range moves from the card to the row label; the card shows only status and the
  action (Đăng ký / Huỷ đăng ký / status text / Nghỉ / Đóng cửa), so nothing is truncated at the
  minimum column width.
- Sub-shifts are rendered in start-time order (DOM / accessibility order matches the visual order).

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `weekly-shift-period-layout`: the shared grid may be given screen-defined rows instead of the 3
  fixed period bands; the 3 bands remain the default.
- `employee-availability-registration`: "Đăng ký ca" lays out the week with one row per khung,
  sorted by start time, each khung card in its own row with the time range in the row label.

## Impact

- Code: `src/components/schedule/weekly-period-grid.tsx`,
  `src/app/(dashboard)/my-availabilities/[id]/employeeScheduleView/scheduleTable.tsx`,
  `.../availability-item.tsx`.
- No API changes, no new endpoints or fields — uses `subShifts[].title/startTime/endTime` already
  returned by `GET /master-shifts/branch/:id`.
- Bản biểu / Bản ký: no visual change (default rows).
- Fixes GitHub issue #46.
