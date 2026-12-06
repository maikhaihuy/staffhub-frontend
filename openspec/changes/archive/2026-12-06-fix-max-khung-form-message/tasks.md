## 1. Fix

- [x] 1.1 Add `noValidate` to the Cấu hình chung `<form>` in `branch-schedule-config-form.tsx`
- [x] 1.2 Review fix: text that isn't a number (`validity.badInput`) → `NaN` → "Vui lòng nhập một số" (schema `invalid_type_error`); render `NaN` as `""` so the typed text stays
- [x] 1.3 `tsc --noEmit` and `pnpm lint` clean

## 2. Manual QA checklist (Quin)

- [x] 2.1 Admin, `/schedule-settings` › Cấu hình chung: enter `0` → Lưu → "Ít nhất 1" under the field, input `aria-invalid="true"`, no browser tooltip, no request in Network
- [x] 2.2 Enter `1.5` → Lưu → "Phải là số nguyên", no request
- [x] 2.3 Value 2 in the field, type `e` after it → Lưu → "Vui lòng nhập một số", typed text kept, no request
- [x] 2.4 Enter `2` → Lưu → saved (PATCH or POST with `maxKhungPerDay: 2`); clear the field → Lưu → saved with `maxKhungPerDay: null`

QA passed 2026-12-06 (Quin): `staffhub-docs/qa/2026-12-06-prs-52-53-54-and-p2b.md`.
