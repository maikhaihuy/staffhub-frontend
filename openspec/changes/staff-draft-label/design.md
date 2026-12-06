## Context

Backend `develop` already behaves per D8: since #73 (`fde90cd`) Employee `GET /assignments` returns
draft assignments and `/availability` rows are no longer masked (`ASSIGNED` shows as such); since #76
(`8a80e0c`) assignment responses carry `subShift.masterShift.publishedAt`. `/availability` rows carried
it already (`availability.types.ts`). `PATCH`/`DELETE /availability/:id` on an assigned registration
→ `409`, `details.code: "ALREADY_ASSIGNED"`, message "Bạn đã được xếp ca này, liên hệ quản lý để đổi".
`PATCH /availability/:id` with `startTime: null, endTime: null` → whole khung.

Today on the frontend:
- `weekly-self-schedule.tsx` renders every assignment the same through `ShiftBlock`.
- `availability-item.tsx` already hides Thay đổi for `ASSIGNED` (the status map has "Đã được xếp ca").
- `registration-sheet.tsx` handles only `REGISTRATION_CLOSED`; other refusals toast and keep the
  sheet open, so a stale `REGISTERED` block stays.
- `useResetAvailabilityToWholeKhung` does DELETE + POST (P2b-FE Decision 3), because `PATCH` could not
  clear a window then.

## Goals / Non-Goals

**Goals:** make a draft shift look provisional on both staff screens; keep an assigned registration
locked even from a stale screen; Cả khung via one `PATCH`.

**Non-Goals:** colleagues' shifts (B24); manager screens; notifications; a "xin đổi ca" request flow.

## Decisions

### D1 Draft look: grey + dashed border + a text line
`/my-calendars` passes `className`, a muted `<span>` as `title` and an extra child to the existing `ShiftBlock` (no new prop, so
the other screens using it are untouched):

```
desktop / 390px (same block, narrower)
┌──────────────────┐     ┌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┐
│ Sáng             │     ╎ Sáng             ╎   ← muted bg (bg-muted/60), dashed border,
│ 08:00 - 12:00    │     ╎ 08:00 - 12:00    ╎     title in text-muted-foreground
│ NVL              │     ╎ NVL              ╎
└──────────────────┘     ╎ Nháp – có thể    ╎   ← text-[11px] italic, wraps on 390px
   published             ╎ thay đổi         ╎
                         └╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┘
                            draft (publishedAt null)
```

The label is text, so the state is not told by colour alone (a11y). Alternative rejected: a badge
in the title row — the block is ~80px wide on a phone and the title already truncates.

States of the page are unchanged: loading, empty week ("Không có ca làm việc"), error. A week that is
all draft just shows every block greyed.

### D2 "Đăng ký ca": extra line under "Đã được xếp ca"

```
┌──────────────────────┐
│ ✓ Đã được xếp ca     │   ← existing green badge
│      cả khung        │   ← existing window line
│ Nháp – có thể thay đổi│  ← new, text-xs text-muted-foreground, only when publishedAt is null
└──────────────────────┘     (no buttons, as today)
```

The green badge stays green: being assigned is a fact even on a draft day; only the day may still
change. `publishedAt` is read from `availability.subShift.masterShift.publishedAt`; missing (older
API) is treated as published, so no false "Nháp".

### D3 `ALREADY_ASSIGNED` → toast, close, refetch
In `registration-sheet.tsx`'s `onError`, next to `REGISTRATION_CLOSED`: on `ALREADY_ASSIGNED`, close the
sheet and `invalidateQueries(queryKeys.availability.all())`. `useAppMutation` already toasts the
API's message. Refetching is enough: the row comes back `ASSIGNED` and D2 renders it. No change to the
page's week lock (this refusal is per registration, not per week).

### D4 Cả khung = one `PATCH` with null times
`useUpdateAvailabilityWindow` takes `{ id, startTime: string | null, endTime: string | null }`; the sheet
calls it with `null`/`null` for Cả khung. `useResetAvailabilityToWholeKhung` is deleted (no other
caller). The update schema's times become `.nullable().optional()`. Keeps the id, so a later assignment
links to the same row, and removes the half-done risk of DELETE succeeding and POST failing.

### D5 Types
`publishedAt: z.string().nullable().optional()` on `masterShift` in `assignment/schemas.ts` and
`availability/schemas.ts` (optional so mock data and older payloads still parse; `undefined` = not
known = no label). Helper `isDraftDay(masterShift?)` returns `masterShift?.publishedAt === null`, in
`features/weekSchedule/utils/week.ts` next to the other week helpers, with the shared copy `DRAFT_LABEL` ("Nháp – có thể thay đổi") used by D1 and D2.

## Risks / Trade-offs

- [Environment without #73 re-seeded] Employee can't read draft assignments → no draft shows at all,
  which is today's behaviour. Nothing breaks.
- [Backend without #76] `publishedAt` missing → treated as published (D5); a draft shift would show
  without the label. #76 is on backend `develop`; Dom must ship it with this.
- [Draft day published while the page is open] The label stays until the next refetch (1 min stale
  time or week change). Acceptable.

## Migration Plan

Frontend only. Deploy with or after backend #73 + #76 and the re-seed. Rollback = revert the PR; the
backend keeps working with the old frontend (DELETE + POST still valid for an unassigned row).
