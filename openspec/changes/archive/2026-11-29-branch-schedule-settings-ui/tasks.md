# Tasks

## 1. Authorization gates
- [x] 1.1 `src/constants/routes.ts`: `/shifts` → `{ action: 'update', subject: 'master-shift-templates' }` (moved into the Manager group as "Khung ca"), `/rosters` → `{ action: 'update', subject: 'master-shifts' }`
- [x] 1.2 `shifts/page.tsx`, `shifts/[id]/page.tsx`, `rosters/page.tsx`: same subjects in `RequireAbility`
- [x] 1.3 grep for other phantom subjects — only `ShipLog` remains (`/shipLogs`, waits for B1)

## 2. Data layer
- [x] 2.1 `endpoints.ts`: `BRANCH_SCHEDULE_CONFIGS` (base, `BY_BRANCH(id)`, `BY_ID(id)`) and `COVERAGE_REQUIREMENTS` (base, `BY_ID(id)`); `queryKeys.ts` entries
- [x] 2.2 `src/features/branchScheduleConfig/`: types, zod schema (`maxKhungPerDay` int ≥ 1 or null, `allowCustomAvailabilityTime`), services (getByBranch → `null` on 404, create, update), hooks (`useGetBranchScheduleConfig`, `useSaveBranchScheduleConfig` doing POST/PATCH)
- [x] 2.3 `src/features/coverageRequirement/`: types, zod schema (days ≥ 1, `HH:mm` start < end, min ≥ 1), services (list by branch, create, update, delete), hooks with `invalidateKey`
- [x] 2.4 Add `requiredHeadcount` to sub shift template types/schemas with the `≤ maxAssignments` refinement
- [x] 2.5 Add `terminationDate` to employee types and form schema (`string | null`, `YYYY-MM-DD`)

## 3. Schedule settings page
- [x] 3.1 `src/app/(dashboard)/schedule-settings/page.tsx` behind `RequireAbility update branch-schedule-configs`; branch tabs filtered by `allowedBranchIds` (`src/lib/casl/branchScope.ts`)
- [x] 3.2 `BranchScheduleConfigForm` (Cấu hình chung) with create-on-first-save
- [x] 3.3 `CoverageRequirementList` + `CoverageRequirementDialog` (weekday chips T2…CN, time inputs, min people, note); delete with confirm
- [x] 3.4 Link "Xem khung ca của chi nhánh" → `/shifts`
- [x] 3.5 Nav entry "Cấu hình lịch" in `MANAGER_ROUTES`

## 4. Existing forms
- [x] 4.1 Sub shift template form: "Định mức (tối thiểu)" field, relabel ceiling "Tối đa (tuỳ chọn)"; show "Định mức N" in the khung list/timeline
- [x] 4.2 Employee form: "Ngày nghỉ việc" clearable date; send `null` on clear (edit only)
- [x] 4.3 Employee list: "Đã nghỉ" badge when `terminationDate <= today`

## 5. Verify
- [x] 5.1 `tsc --noEmit` and `lint` clean (no new errors vs `develop`)
- [x] 5.2 Manual, seeded DEV Manager: sidebar shows Khung ca / Lịch / Cấu hình lịch; `/shifts`, `/rosters` render; save config (create, then update); add/edit/delete "CN 10:00–16:00 ≥ 3"; set định mức 2 and see it in the list; định mức > tối đa blocked; set/clear Ngày nghỉ việc
- [x] 5.3 Manual, Admin: all branches appear as tabs
- [x] 5.5 Manual, seeded Employee: no Khung ca / Lịch làm việc / Cấu hình lịch in the sidebar; the three pages show "Không có quyền truy cập"
- [x] 5.4 Check request payloads in the network tab (times `1970-01-01T10:00:00.000Z`, `daysOfWeek: [0]`, `terminationDate: "2026-12-15"`)
