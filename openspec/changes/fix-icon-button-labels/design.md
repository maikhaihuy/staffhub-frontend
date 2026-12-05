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
- no change to sizes or row layout.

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
   - Today's delete buttons have no `size="icon"` (wider, `h-9 px-4`). Making them `size-9`
     squares matches edit, and the extra width they had goes away.
3. **Names**:
   - `Sửa <name>`, `Xoá <name>`, `Phân quyền <name>` (roles), `Tuỳ chọn khung <tên>`,
     `Tuỳ chọn loại ca` (`/shifts/[id]` header);
   - for tasks: `Xoá việc <title>`;
   - for permissions: `<action>:<subject>`, as the confirm uses.
   - Tooltips are the short verb.
4. **Disabled system-role delete**: keep the `span` wrapper pattern, now inside `IconButton`. When
   `disabled` and a `disabledReason` is given, the trigger is a `span tabIndex=0` around the
   disabled button, with tooltip = reason.

## Risks / Trade-offs

- [Tooltips don't show on touch screens] → the accessible name still works, and the red colour is
  the visible cue that matters on phones. These are admin desktop screens.
- [Nested `asChild` (DropdownMenuTrigger → TooltipTrigger → Button)] → standard Radix composition.
  Checked in the smoke test: the menu still opens with click, Enter and Space.
