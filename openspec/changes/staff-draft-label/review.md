# Review: staff-draft-label (B23)

## spec-reviewer: matches
Every requirement and scenario is implemented, and tasks 1.x–3.1 are done. There are no design deviations.

| Finding | Severity | Fix |
|---|---|---|
| `DRAFT_LABEL` constant not named in the design | low | Added to design D5 |
| proposal Impact left out `weekSchedule/utils/week.ts` | low | Added |
| Note: after `ALREADY_ASSIGNED`, only the availability queries are refetched; `/my-calendars` picks up the assignment on its normal refetch | note | Accepted (design Risks) |

## code-reviewer: ready
The backend contract is confirmed against `staffhub-backend` `origin/develop`: `UpdateAvailabilityDto` accepts `string | null`, the 409 carries `details.code: ALREADY_ASSIGNED`, and both payloads carry `publishedAt`.

| Finding | Severity | Fix |
|---|---|---|
| `weekly-self-schedule.tsx`: `[&>p:first-child]` greys the title by assuming `ShiftBlock`'s markup | minor | Fixed: a draft passes a muted `<span>` as `title`; design D1 updated |

## Checks
`pnpm exec tsc --noEmit` passes, and `pnpm lint` reports no warnings or errors (after the fixes).
