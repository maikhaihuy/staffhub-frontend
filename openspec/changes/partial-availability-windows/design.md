## Context

See proposal.md for why. Current state (frontend `develop` @ `93f270b`, backend `develop` @ `e733556`):

- `AvailabilityItem` (staff block) offers only "Đăng ký" (whole khung) / "Huỷ đăng ký".
  `availabilitySchema` already has optional `startTime/endTime`; the toasts are English.
- Backend:
  - `POST /availability`: `startTime/endTime` optional, both or neither, inside the khung.
  - `PATCH /availability/:id`: same rules, but **cannot clear** a window, because a missing or
    `null` time leaves the stored value unchanged.
  - `PATCH /assignments/:id`: takes `plannedStartTime/plannedEndTime`; `null` for both clears them.
  - Creating an assignment from an availability with a window copies that window.
  - The week payload's assignments carry `plannedStartTime/plannedEndTime`.
- Khung times are full floating datetimes (`workDate` + wall-clock time, UTC components), e.g.
  `2026-12-07T08:00:00.000Z`. A window must use the **same date** as its khung, e.g.
  `2026-12-07T10:00:00.000Z`, or the "inside the khung" check fails.
- Error bodies: `{ message: "<vi>", details: { code } }`. `useAppMutation` already toasts `message`.

## Goals / Non-Goals

**Goals:**
- One window picker shared by staff and manager.
- A window can never be sent outside its khung, because the dropdowns only offer times inside it.
- Staff can register a whole khung in two taps.

**Non-Goals:**
- Rule warnings (P3).
- Actual hours (P4).
- A manager registering on behalf of staff (B16).
- Showing the real per-branch deadline (Q2 = fixed line).
- The planned window inside the "Xếp" action itself: set it on the chip after assigning.

## Screen design (for Huy's approval)

### Staff — `/my-availabilities/[id]`, desktop

```
Đăng ký ca                                      [‹ Tuần trước] [Tuần này] [Tuần sau ›]
┌──────────────────────────────────────────────────────────────────────────────┐
│ Chọn những ca bạn đi làm được. Bạn có thể đổi hoặc huỷ khi quản lý chưa xếp ca. │
│ Hạn đăng ký: hết Thứ 7 trước tuần làm.                                        │
└──────────────────────────────────────────────────────────────────────────────┘
               T2 07/12            T3 08/12                 …
Sáng         ┌ Sáng ─────────┐   ┌ Sáng ────────────────┐
08:00–12:00  │  [ Đăng ký ]  │   │ ● Đã đăng ký, chờ    │
             └───────────────┘   │   xếp ca             │
                                 │   10:00 – 12:00      │
                                 │  [ Thay đổi ]        │
                                 └──────────────────────┘
```
- Rows are khung, labelled with the khung's title and hours (#46, `fix-availability-khung-rows`);
  the block itself never repeats the khung hours.
- A registered block keeps today's status badge (orange "Đã đăng ký, chờ xếp ca", green "Đã được
  xếp ca"); an unregistered block has no badge.
- Under the badge (or alone):
  - not registered → **Đăng ký**;
  - `REGISTERED` → "cả khung" or `10:00 – 12:00` + **Thay đổi**;
  - `ASSIGNED` → "Đã được xếp ca" + the window, no action;
  - closed → "Đóng cửa" / "Nghỉ", as today.

### Staff — registration sheet (Dialog on desktop, bottom Drawer at 390 px)

```
┌ Đăng ký · T2 07/12 · Sáng 08:00–12:00 ─────────┐
│ (•) Cả khung                                   │
│ ( ) Một phần                                   │
│       Vào [10:00 ▾]   Ra [12:00 ▾]             │   ← shown only for Một phần
│                                                │
│ [Huỷ đăng ký]                 [Đóng]  [ Lưu ]  │   ← "Huỷ đăng ký" only when editing
└────────────────────────────────────────────────┘
```
- Vào offers khung start … end−30′, and Ra offers Vào+30′ … khung end, in 30-minute steps.
- Choosing a Vào later than Ra moves Ra forward. The default for Một phần is the whole khung, which
  the staff member then narrows.
- If Một phần equals the whole khung, the app saves it as Cả khung (no window is sent).
- New: Lưu sends `POST`. Editing: Lưu sends `PATCH`, or the Decision 3 path when changing back to
  Cả khung. "Huỷ đăng ký" sends `DELETE`.
- Lưu is disabled while the request runs or when nothing has changed.

### Staff — states

| State | Shows |
|---|---|
| Loading | spinner, as today |
| No branch / closed khung | as today |
| API refuses with `REGISTRATION_CLOSED` | toast with the API message. An amber line replaces the deadline line: "Đã hết hạn đăng ký tuần này." Every Đăng ký / Thay đổi button of that week and branch is disabled until the week changes. |
| `SHIFT_CLOSED` / `BRANCH_NOT_MEMBER` / other | toast with the API message; the sheet stays open |

### Phone (390 px), staff

```
Đăng ký ca
[‹][Tuần này][›]
┌ Hạn đăng ký: hết Thứ 7 trước tuần làm. ┐
grid scrolls → (unchanged)
─────────────── drawer ───────────────
Đăng ký · T2 07/12 · Sáng 08:00–12:00
(•) Cả khung   ( ) Một phần
Vào [10:00▾]  Ra [12:00▾]
[        Lưu        ]          ← full width
[       Đóng        ]
[ Huỷ đăng ký ]                ← only when editing
```

### Manager — Tab Lịch (`/rosters`)

```
│ T2 07/12 ⋮ │ (An ✕)(Bình 10-12 ✕)  2/2 │ (Bình ✕)        1/2 ⚠ │
Giờ trong tuần:  Bình · 7,5h   An · 4h
```
- The chip's name part is a button that opens "Giờ làm":

```
┌ Giờ làm · Bình · T2 07/12 · Sáng 08:00–12:00 ──┐
│ Đăng ký: 10-12                                  │   ← their registration, if any
│ (•) Cả khung  ( ) Một phần   Vào [..] Ra [..]   │
│                               [Đóng]  [ Lưu ]   │
└─────────────────────────────────────────────────┘
```
- Lưu sends `PATCH /assignments/:id`. Cả khung sends `{ plannedStartTime: null, plannedEndTime: null }`.
- Needs `update` on `assignments`; without it the chip is plain text.
- The ✕ is unchanged.
- The picker is unchanged. Its hint already shows `x` / `10-12`, and the API copies a registrant's
  window on create.

## Decisions

1. **One shared `TimeWindowFields`** (`src/components/schedule/time-window-fields.tsx`).
   - Props: the khung's `startTime/endTime` ISO strings, a value `{ start, end } | null` (null =
     cả khung) and `onChange`.
   - Options are built from the khung datetime plus n×30′ via UTC getters, so the value is already
     a same-date ISO string with `Z`. It is not built with `getTimeFromString`, which uses the 1970
     date, and the backend would reject that as outside the khung.
   - A khung whose length isn't a multiple of 30′ (e.g. 16:00–21:30 is fine, 16:00–21:45 is not)
     gets its end as the last option. Moving Vào onto or past Ra moves Ra to the next option, so
     Ra can never pass the khung end.
   - A khung whose end is not after its start is treated as crossing midnight (end + 1 day). No
     template does this today and the backend would refuse a window ending after midnight
     (it compares against the stored khung end) - cross-midnight khung are unsupported; the guard
     only keeps the options from being empty.
2. **Sheet = Dialog on desktop / Drawer on mobile**, the same `useIsMobile` pattern as `AssignPicker`.
   The manager's "Giờ làm" sheet uses the same shell.
3. **Changing a partial registration back to "Cả khung" = `DELETE` then `POST` without times.**
   - The backend's `PATCH /availability` cannot clear a window (missing or `null` = unchanged), so
     the frontend makes two calls.
   - Both calls check the same deadline. The only failure between them is a khung closed in that
     instant, and staff can't act on a closed khung anyway.
   - The registration gets a new id. That is harmless for a truly `REGISTERED` row, but see Risks:
     before publish, the API shows a draft-assigned row to its employee as `REGISTERED`, so an
     assignment *can* link to it.
   - **Backlog B22 (Ben):** `PATCH /availability` will take `null` for both times, as
     `PATCH /assignments` does. Then this becomes one PATCH.
   - *Alternative*: wait for Ben. Rejected, because the brief says no backend change.
4. **Closed-registration state is local.**
   - `REGISTRATION_CLOSED` (read from `details.code`) sets a flag keyed by `branchId + week` in the
     page.
   - The flag is not persisted. A reload shows the buttons again, and the next attempt gets the
     same 409 (Q2 = keep it simple).
   - The flag is compared by key, not cleared: other weeks/branches are unlocked, and coming back
     to the refused week in the same visit shows it locked again (the API would refuse it anyway).
5. **Assignments carry the window.**
   - `assignmentSchema` and `WeekAssignment` gain `plannedStartTime/plannedEndTime`.
   - Chips use `formatWindow`, the same function registrations use. The chip maps its assignment's
     `planned*` fields to `{ startTime, endTime }` before calling it.
   - `weeklyHours` uses `planned ?? khung`.
6. **New `useUpdateAssignmentWindow`** in `features/weekSchedule/hooks`. It invalidates the same keys
   as the other week writes (`weekSchedule`, `assignments`, `masterShifts`, `availability`).
   Success toast: "Đã cập nhật giờ làm".
9. **Copy.** Toasts: "Đã đăng ký ca", "Đã cập nhật đăng ký" (PATCH and the DELETE+POST path,
   one toast), "Đã huỷ đăng ký", "Đã cập nhật giờ làm". Sheet descriptions: "Chọn cả khung, hoặc chỉ
   phần giờ bạn đi làm được." (staff) / "Chọn cả khung, hoặc chỉ phần giờ người này làm." (manager).
7. **`/my-calendars`** prints `getTime(planned ?? khung)`. On Đăng ký ca an `ASSIGNED` block keeps
   showing the staff member's *registered* window (it is their registration); the window the manager
   planned is what `/my-calendars` shows once the day is published. Period placement keeps using the khung,
   so blocks stay aligned with the rest of the week.
8. **Branch settings**:
   - Remove the field from `branchScheduleConfigFormSchema`, the form defaults and the reset
     mapping, so it is never sent.
   - The response schema doesn't list it. Zod's default `strip` drops it, so it doesn't matter
     whether the backend still returns it.

## Risks / Trade-offs

- **[Known gap, Huy accepted 2026-12-05] Editing a registration a draft assignment already uses.**
  Before the day is published, backend `present()` shows an `ASSIGNED` availability to its employee
  as `REGISTERED`, and `PATCH`/`DELETE /availability` don't check for an assignment. So "Thay đổi"
  can change the registered window while `Assignment.planned*` keeps the copied one, and the
  DELETE+POST path (or "Huỷ đăng ký", already before this change) unlinks the assignment
  (`onDelete: SetNull`). The frontend can't tell the cases apart. → Closed by decision D8 and
  backlog **B22** (backend, Ben, after this change merges): no more `ASSIGNED`→`REGISTERED`
  masking, and `PATCH`/`DELETE /availability` answer `409 ALREADY_ASSIGNED` ("Bạn đã được xếp ca
  này, liên hệ quản lý để đổi") when an assignment references the row; this UI shows that message
  with no frontend change. **B23** (frontend, after B22) adds the greyed "Nháp" label.

- [DELETE+POST isn't atomic] → this happens only on "Một phần → Cả khung", and only while the
  registration is `REGISTERED`. On a POST failure the toast shows the message and the block shows
  "Đăng ký" again (honest state).
- [Staff grid cells are narrow (112 px minimum day column)] → the block holds at most the status
  badge, one window line and one button; everything else lives in the sheet. Khung hours are in the
  row label since #46, so the window line is the only time shown in the block.
- [Fixed deadline text is wrong if a branch changes `availabilityCloseHoursBefore`] → accepted by Q2.
  Both branches use 24 h.

## Migration Plan

Frontend only, one PR. It must merge before backend B20, because the backend rejects unknown fields
once B20 removes `allowCustomAvailabilityTime`. Rollback = revert. The backend keeps accepting the
old payloads until B20.
