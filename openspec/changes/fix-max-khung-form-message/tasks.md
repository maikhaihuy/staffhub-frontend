## 1. Fix

- [ ] 1.1 Add `noValidate` to the Cấu hình chung `<form>` in `branch-schedule-config-form.tsx`
- [ ] 1.2 `tsc --noEmit` and `pnpm lint` clean

## 2. Manual QA checklist (Quin)

- [ ] 2.1 Admin, `/schedule-settings` › Cấu hình chung: enter `0` → Lưu → "Ít nhất 1" under the field, input `aria-invalid="true"`, no browser tooltip, no request in Network
- [ ] 2.2 Enter `1.5` → Lưu → "Phải là số nguyên", no request
- [ ] 2.3 Enter `2` → Lưu → saved (PATCH or POST with `maxKhungPerDay: 2`); clear the field → Lưu → saved with `maxKhungPerDay: null`
