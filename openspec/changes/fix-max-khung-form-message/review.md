# Review — fix-max-khung-form-message (#37)

Reviewed 2026-12-05 on `bugfix/schedule-settings-max-khung-message` (commits bdc11cb, 01a9763).

## spec-reviewer — verdict: matches

| Severity | Finding | Resolution |
|---|---|---|
| low | With browser validation off, text that isn't a number (`3e`, `-`) reads as `""` → `null` → saves "no limit" | **Fixed** (same as the code-review major below) |
| info | "Empty stays valid" has no scenario | Covered by QA task 2.4 |
| — | Cross-change check: this change ADDs a new requirement, while `partial-availability-windows` MODIFIES "Branch schedule config can be edited", so the two archive in either order | — |

## code-reviewer — verdict: fix first → fixed

| Severity | Finding | Resolution |
|---|---|---|
| major | `noValidate` made `badInput` text save as `null` ("no limit") with a success toast | **Fixed**: `validity.badInput` → `NaN`, schema `invalid_type_error: "Vui lòng nhập một số"`, `NaN` rendered as `""` so the typed text stays. Checked in the browser: `2e` shows the message and sends nothing. New scenario + QA 2.3 |
| minor | No upper bound: values above Int32 pass zod and the backend `@Min(1)`, then fail in the DB | Not in this fix (existed before; the right maximum is a product rule). Note for Blaise: pick a maximum and add `@Max` on the backend, then `.max()` here |
| minor | `sub-shift-template-form.tsx` has the same #37 bug (`min={1}`, no `noValidate`, `"" → null`) | Out of scope. Note for Blaise: new frontend bug, same fix pattern |
| minor | The coverage form maps `""` to `NaN`, while this form maps `""` to `null` | Kept on purpose: max khung is optional (empty = no limit), coverage headcount is required. Both now map bad text to `NaN` |
