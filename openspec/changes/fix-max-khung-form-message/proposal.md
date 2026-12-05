## Why

QA found (issue #37, QA-2026-11-29-2, minor) that on `/schedule-settings` › Cấu hình chung,
entering `0` or `1.5` in "Tối đa số khung / người / ngày" and pressing "Lưu" shows only the
browser's own tooltip, in the browser's language ("Value must be greater than or equal to 1."). The
field is not marked invalid and no message appears under it. The coverage dialog on the same page
shows "Ít nhất 1 người" under its field.

Root cause: the input has `type="number" min={1}` inside a `<form>` without `noValidate`. The
browser's own validation blocks the submit before `react-hook-form` runs the zod schema, which
already has Vietnamese messages ("Ít nhất 1", "Phải là số nguyên").

## What Changes

- The Cấu hình chung form turns off the browser's validation (`noValidate`), so the zod schema
  validates on "Lưu". The message shows under the field, and the field is marked invalid.
- Text the browser can't read as a number (`-`, `2e`) stays invalid ("Vui lòng nhập một số")
  instead of being read as an empty field, which would silently save "no limit" now that the
  browser no longer blocks it (code review).
- Nothing else changes: valid values save as before, and nothing is sent when the value is invalid.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `branch-schedule-settings`: an invalid "Tối đa số khung / người / ngày" shows a Vietnamese
  message under the field.

## Impact

- Code: `src/features/branchScheduleConfig/components/branch-schedule-config-form.tsx` and `schemas.ts`.
- No API change.
- Fixes GitHub issue #37.
