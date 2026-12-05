"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";

/** Focus returns to a menu trigger right after the menu closes. */
const MENU_CLOSE_GRACE_MS = 300;

type IconButtonProps = Omit<React.ComponentProps<typeof Button>, "size" | "aria-label" | "asChild"> & {
  /** Accessible name; include the row it acts on, e.g. "Xoá Nguyễn Văn A". */
  label: string;
  /** Short visible hint on hover / focus. Defaults to `label`. */
  tooltip?: string;
  /** Red, so delete never looks like edit (issue #39). */
  destructive?: boolean;
  /** With `disabled`: shown as the tooltip, explaining why. */
  disabledReason?: string;
};

/**
 * Icon-only action button with a Vietnamese accessible name and a tooltip
 * (issue #39). Spreads the rest props (and React 19's `ref`) onto the
 * button, so it also works as `<DropdownMenuTrigger asChild>`'s child.
 */
export function IconButton({
  label,
  tooltip,
  destructive = false,
  disabledReason,
  variant,
  className,
  children,
  disabled,
  onClick,
  ...props
}: IconButtonProps) {
  // A disabled button gets no focus or pointer events, so a disabled button
  // with a reason stays focusable as `aria-disabled` and ignores clicks;
  // the tooltip (Radix's aria-describedby) says why.
  const softDisabled = !!disabled && !!disabledReason;

  // As a menu trigger (`aria-expanded` comes from DropdownMenuTrigger), the
  // menu hands focus back on close, which would pop the tooltip up and leave
  // it there. Ignore opens while the menu is open and just after it closes.
  const expanded = props["aria-expanded"];
  const [open, setOpen] = React.useState(false);
  const closedAt = React.useRef(0);
  const wasExpanded = React.useRef(false);
  React.useEffect(() => {
    if (expanded) setOpen(false);
    else if (wasExpanded.current) closedAt.current = Date.now();
    wasExpanded.current = !!expanded;
  }, [expanded]);

  return (
    <Tooltip
      open={open}
      onOpenChange={(next) => {
        if (next && (expanded || Date.now() - closedAt.current < MENU_CLOSE_GRACE_MS)) return;
        setOpen(next);
      }}
    >
      <TooltipTrigger asChild>
        <Button
          size="icon"
          aria-label={label}
          variant={variant ?? (destructive ? "ghost" : "secondary")}
          disabled={softDisabled ? undefined : disabled}
          aria-disabled={softDisabled || undefined}
          className={cn(
            destructive && "text-destructive hover:bg-destructive/10 hover:text-destructive",
            softDisabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
            className
          )}
          onClick={(e) => {
            if (softDisabled) {
              e.preventDefault();
              return;
            }
            onClick?.(e);
          }}
          {...props}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{softDisabled ? disabledReason : (tooltip ?? label)}</TooltipContent>
    </Tooltip>
  );
}
