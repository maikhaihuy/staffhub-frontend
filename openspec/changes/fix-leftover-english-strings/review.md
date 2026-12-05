# Review — fix-leftover-english-strings (#38)

Reviewed 2026-12-05 on `bugfix/leftover-english-strings` (commits aff54dd, 9c6578a).

## spec-reviewer — verdict: matches

| Severity | Finding | Resolution |
|---|---|---|
| info | `src/app/(auth)/login/loginForm.tsx` still has English text ("Login", "Or continue with", …), but it is dead code: the login page renders `features/auth/components/LoginForm` | Left for B21 (delete the file or translate) |
| info | `app-breadcrum.tsx` imports `ui/breadcrumb` but not `BreadcrumbEllipsis` ("More") | Exclusion still valid |

## code-reviewer — verdict: ready

| Severity | Finding | Resolution |
|---|---|---|
| minor | "Mở/thu gọn menu" may be read as "gạch chéo" and looks awkward as a tooltip | **Fixed**: "Mở hoặc thu gọn menu" |
| minor | The only `SidebarTrigger` (`app-header.tsx`) overrides the sr-only text with `aria-label="Mở menu"`, which is not quite right on desktop, where the button collapses an open sidebar | Kept: "Mở menu" is the name the #36 spec (`fix-mobile-navigation`) and its QA checklist fix, and on phones (the main case) it is exact. Revisit if Quin reports it |
| minor | `task-template-section.tsx` delete button is icon-only, with no accessible name | Moved to #39 (icon-only buttons), the next item |
| pre-existing | Pagination ellipsis is `aria-hidden`, so "Các trang khác" is never read; the ellipsis is unused | No action (upstream shadcn behaviour) |
| pre-existing | `page-navigator.tsx` pagination links are `<a>` with `onClick` and no `href`, so not keyboard-reachable | Note for Blaise: new a11y bug |
| trivial | "Đăng nhập thành công" vs "Đổi mật khẩu thành công!" punctuation | Align in B21 |
