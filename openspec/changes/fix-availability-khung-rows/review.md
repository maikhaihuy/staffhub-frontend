# Review — fix-availability-khung-rows

Reviewed 2026-12-05 on `bugfix/availability-khung-rows` (uncommitted diff vs `origin/develop`).

## spec-reviewer — verdict: matches

| Severity | Finding | Resolution |
|---|---|---|
| low | `assignLanes` now drops blocks whose ids match no row — not covered by design | Kept; documented under design.md Decision 1 |
| low (doc) | proposal Impact listed `periods.ts` as changed; it isn't | Removed from proposal.md |

All requirements/scenarios of both delta specs and tasks 1.1–3.3 confirmed; 3.4 (manual QA) open.

## code-reviewer — verdict: ready (no blockers/majors)

| Severity | Finding | Resolution |
|---|---|---|
| minor | `scheduleTable.tsx`: `title ?? ""` guard on a required field | Fixed — `a.title.localeCompare(b.title)` |
| minor | `scheduleTable.tsx`: needless copy before sort of a fresh array | Fixed |
| minor | grid field/helper still named `periods` though it now holds row ids | Not changed — documented in a comment; renaming touches two unrelated screens |
| minor, pre-existing | `availability-item.tsx`: a `CANCELLED` registration shows "Đã hủy" with no way to re-register; spelling "Huỷ" vs "hủy" | Huy asked to fix both (2026-12-05). Spelling fixed → "Đã huỷ" (task 2.4). Re-register from `CANCELLED` **not built**: backend `develop` never writes `CANCELLED` (create = `REGISTERED`, PATCH DTO has no `status`, unregister = `DELETE`), and a `POST /availability` on an existing row would fail the `@@unique([employeeId, subShiftId])` constraint — the state is unreachable today. Noted for Ben if a cancel-by-manager flow is ever added. |

Re-verified after fixes: `tsc --noEmit` passes.
