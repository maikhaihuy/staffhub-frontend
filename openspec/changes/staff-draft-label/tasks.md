## 1. Types and helpers

- [x] 1.1 `features/assignment/schemas.ts` and `features/availability/schemas.ts`: `publishedAt: z.string().nullable().optional()` on `subShift.masterShift`
- [x] 1.2 `features/availability/schemas.ts`: update schema times `.nullable().optional()`
- [x] 1.3 `features/weekSchedule/utils/week.ts`: `isDraftDay(masterShift?)` (`publishedAt === null` → true; missing → false)

## 2. Screens

- [x] 2.1 `/my-calendars` (`weekly-self-schedule.tsx`): draft blocks get muted bg, dashed border, muted title and the line "Nháp – có thể thay đổi" (design D1)
- [x] 2.2 "Đăng ký ca" (`availability-item.tsx`): `ASSIGNED` + draft day shows "Nháp – có thể thay đổi" under the window line (D2)
- [x] 2.3 `registration-sheet.tsx`: on `ALREADY_ASSIGNED` close the sheet and invalidate `queryKeys.availability.all()` (D3)
- [x] 2.4 Cả khung saves with one `PATCH` `startTime: null, endTime: null`; widen `useUpdateAvailabilityWindow`, delete `useResetAvailabilityToWholeKhung`, update the sheet's doc comment (D4)

## 3. Verify

- [x] 3.1 `pnpm exec tsc --noEmit` and `pnpm lint` clean (no `pnpm build` while the dev server runs)
- [x] 3.2 Run `spec-reviewer` and `code-reviewer`; fix findings; record them in `review.md`

## 4. Manual QA (DEV, re-seeded after backend #73; backend `develop` with #76)

- [ ] 4.1 Manager `0900000009`: assign Employee `0900000001` to Mon Sáng of an unpublished week. Employee, `/my-calendars` on that week: Mon Sáng block greyed, dashed border, "Nháp – có thể thay đổi". Manager Chốt lịch → Employee reloads → block normal, no label
- [ ] 4.2 Employee "Đăng ký ca" same week before Chốt: Mon Sáng shows "Đã được xếp ca", the window, "Nháp – có thể thay đổi", no Thay đổi / Huỷ đăng ký; after Chốt: no "Nháp" line
- [ ] 4.3 Stale tab: Employee opens "Đăng ký ca" with Mon Tối `REGISTERED`; Manager assigns them Mon Tối; Employee taps Thay đổi › Huỷ đăng ký → `DELETE` 409, toast "Bạn đã được xếp ca này, liên hệ quản lý để đổi", sheet closes, block "Đã được xếp ca"; registration still in Network response
- [ ] 4.4 Manager removes the Mon Tối assignment → Employee's block "Đã đăng ký, chờ xếp ca" with Thay đổi again
- [ ] 4.5 Employee: a `REGISTERED` Một phần `18:00 – 21:30` → Thay đổi → Cả khung → Lưu: Network shows exactly one `PATCH /availability/<id>` with body `{"startTime":null,"endTime":null}`, same id in the response; block "cả khung"; toast "Đã cập nhật đăng ký"
- [ ] 4.6 390px: `/my-calendars` draft label wraps inside the block, no page horizontal scroll
