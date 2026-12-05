# Review — fix-icon-button-labels (#39)

Reviewed 2026-12-05 on `bugfix/icon-button-labels` (commits 9d64f52, a0f2df8).

## spec-reviewer — verdict: gaps found → fixed

| Severity | Finding | Resolution |
|---|---|---|
| medium | "Every icon-only action button" spec vs two buttons the scan missed: copy-temp-password (`employee/detail.tsx`, no name) and coverage rows (`coverage-requirement-section.tsx`, bare "Sửa"/"Xoá", no tooltip, delete not red) | **Fixed**: both use `IconButton`; proposal table lists them; spec wording narrowed to what is covered (week navigator / roster cell buttons are already named) |
| medium | Task 2.6 checked while the rescan was incomplete | **Fixed** with the above; rescan re-run (task 2.7) |
| low-medium | `gap-2` row wrapper not recorded and against the "no layout change" goal | **Fixed** in artifacts: design Decision 2 and Goals, proposal What Changes |
| info | `disabledReason` / no `asChild` not in Decision 1 | Covered by Decision 4 |

## code-reviewer — verdict: fix first → fixed

| Severity | Finding | Resolution |
|---|---|---|
| major | Disabled-with-reason used a role-less `span tabIndex=0 aria-label`: screen readers may drop the name, and it adds a second item | **Fixed**: `aria-disabled` button that stays focusable, blocks clicks; reason via the tooltip (`aria-describedby`). Checked: one tab stop "Xoá Admin", `aria-disabled="true"`, tooltip "Vai trò hệ thống không xoá được" |
| minor | Menu trigger tooltip pops up and stays after the menu closes (focus return) | **Fixed**: controlled tooltip ignores opens while expanded and 300 ms after (design Decision 5). Checked: Escape → focus on "…", no tooltip; later Tab shows it |
| minor | Copy-temp-password button nameless | **Fixed** (`IconButton`, "Sao chép mật khẩu tạm") |
| minor | Coverage buttons below the new spec | **Fixed** (`IconButton`, row names, red delete) |
| minor | Task delete has no confirmation | **Fixed**: `Xoá việc "…"?` (design Decision 6) |
