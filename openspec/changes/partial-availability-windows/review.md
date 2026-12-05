# Review — partial-availability-windows

Reviewed 2026-12-05 on `feature/partial-availability-windows` (commit `b9b6fd4` vs `origin/develop`).

## spec-reviewer — verdict: gaps found (all requirements and scenarios implemented)

| Severity | Finding | Resolution |
|---|---|---|
| medium | `time-window-fields.tsx`: moving Vào onto/past Ra pushed Ra to Vào+30′, which can pass the end of a khung that isn't a multiple of 30′ (e.g. 21:45) | Fixed — Ra moves to the next valid slot |
| low | REGISTRATION_CLOSED lock compared by key, never cleared (returning to the week shows it locked) | Kept; documented in design Decision 4 |
| low | Cross-midnight branch in `khungSlots` not in design | Kept as a guard; documented as unsupported (Decision 1) |
| low | Toast "Đã cập nhật giờ làm" and sheet descriptions not in design | Added to design (Decision 6, new Decision 9) |
| low | Phone drawer shows Đóng, not in the 390 px sketch | Sketch updated |

## code-reviewer — verdict: fix first (one major needing a decision)

| Severity | Finding | Resolution |
|---|---|---|
| major | Before publish the API shows a draft-`ASSIGNED` availability as `REGISTERED`; "Thay đổi" (PATCH / DELETE+POST) and "Huỷ đăng ký" can then desync or unlink the assignment. Needs a backend guard | **Huy accepted as a known gap (2026-12-05).** Recorded in design Risks, Decision 3 premise corrected; closed by D8 / backlog B22 (backend `409 ALREADY_ASSIGNED`) and B23 (frontend Nháp label) |
| minor | "Giờ làm" sheet showed "Đăng ký: x" | Fixed — `formatWindowLong` ("cả khung" / "10:00 – 12:00") |
| minor | `ASSIGNED` block on Đăng ký ca shows the registered, not the planned, window | Kept (it is their registration); documented in Decision 7 — `/my-calendars` shows the planned window |
| minor | Cross-midnight wrap would produce windows the backend refuses | Documented as unsupported (same as spec-reviewer low) |

Verified OK by code-reviewer: floating-time handling, all four save paths, REGISTRATION_CLOSED lock,
event bubbling through the sheet portal, `update assignments` gate, DTO contract with backend
`develop` @ `e733556`, `weeklyHours`, Vietnamese copy.

Re-verified after fixes: `tsc --noEmit` ✓, `pnpm lint` ✓, `openspec validate --strict` ✓.
