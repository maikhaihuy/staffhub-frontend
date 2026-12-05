## Context

Row actions are plain shadcn `Button`s with only a lucide icon, built inline in each page's
`GenericTable` `actions` column. The khung "…" buttons are `DropdownMenuTrigger asChild` triggers.
`ui/tooltip.tsx`'s `Tooltip` already brings its own `TooltipProvider`, so it works anywhere.
`/roles` already wraps the disabled system-role delete in a tooltip (via a `span`, because
disabled buttons don't fire pointer events).

## Goals / Non-Goals

**Goals:**
- one component, so every icon button gets a name, a tooltip and a consistent look;
- delete clearly red;
- no change to button sizes except delete (Decision 2), and only a small gap between row actions.

**Non-Goals:**
- text buttons;
- replacing `window.confirm`;
- icon *links* that already have a `title`;
- the pagination keyboard bug.

## Decisions

1. **`IconButton` in `src/components/shared/icon-button.tsx`.**
   - Props: `label` (the accessible name, required), `tooltip` (visible hint, default `label`),
     `destructive?`, plus `Button` props except `size` (always `icon`) and `aria-label`.
   - Children: the icon.
   - Renders `Tooltip > TooltipTrigger asChild > Button size="icon" aria-label={label}`.
   - React 19 passes `ref` as a prop, and the rest props are spread to the `Button`. So
     `<DropdownMenuTrigger asChild><IconButton …/></DropdownMenuTrigger>` keeps working: both
     Radix `Slot`s merge their handlers and ref onto the same `<button>`.
2. **Destructive look**: `variant="ghost"` and
   `text-destructive hover:text-destructive hover:bg-destructive/10`. The edit buttons keep
   `variant="secondary"`.
   - Row actions get a `flex justify-end gap-2` wrapper (in the `text-right` cell), so edit and
     delete don't sit flush. This is the "small gap" of the design Huy approved.
   - Today's delete buttons have no `size="icon"` (wider, `h-9 px-4`). Making them `size-9`
     squares matches edit, and the extra width they had goes away.
3. **Names**:
   - `Sửa <name>`, `Xoá <name>`, `Phân quyền <name>` (roles), `Tuỳ chọn khung <tên>`,
     `Tuỳ chọn loại ca` (`/shifts/[id]` header);
   - for tasks: `Xoá việc <title>`;
   - for permissions: `<action>:<subject>`, as the confirm uses.
   - Tooltips are the short verb.
4. **Disabled with a reason (system-role delete): `aria-disabled`, not `disabled`.**
   - When `disabled` and a `disabledReason` is given, the button keeps focus and hover:
     `aria-disabled="true"`, clicks are blocked, and it gets `opacity-50 cursor-not-allowed`.
   - The tooltip shows the reason; Radix links it by `aria-describedby`.
   - *Changed in review*: a `span tabIndex=0` wrapper (the old `/roles` pattern) was rejected. A
     generic span can't carry `aria-label`, and it left two confusing items (the span and a
     nameless-to-keyboard disabled button).
5. **Menu triggers: no tooltip on focus return.**
   - Radix gives focus back to the trigger when its menu closes, which re-opened the tooltip and
     left it up.
   - `IconButton` controls the tooltip. It ignores opens while `aria-expanded` is true and for
     300 ms after it turns false. Later hovers and Tabs work as usual.
6. **Task delete asks first** (`window.confirm`), like every other delete touched here.

## Risks / Trade-offs

- [Tooltips don't show on touch screens] → the accessible name still works, and the red colour is
  the visible cue that matters on phones. These are admin desktop screens.
- [Nested `asChild` (DropdownMenuTrigger → TooltipTrigger → Button)] → standard Radix composition.
  Checked in the smoke test: the menu opens with click and Enter. The dropdown's `data-state` and
  `aria-expanded` win over the tooltip's.
- [300 ms grace after a menu closes] → a Tab back onto the trigger inside 300 ms shows no tooltip.
  Accepted.
