"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";

type IconButtonProps = Omit<React.ComponentProps<typeof Button>, "size" | "aria-label" | "asChild"> & {
  /** Accessible name; include the row it acts on, e.g. "Xoá Nguyễn Văn A". */
  label: string;
  /** Short visible hint on hover / focus. Defaults to `label`. */
  tooltip?: string;
  /** Red, so delete never looks like edit (issue #39). */
  destructive?: boolean;
  /** Shown as the tooltip when `disabled`, explaining why. */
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
  ...props
}: IconButtonProps) {
  const button = (
    <Button
      size="icon"
      aria-label={label}
      variant={variant ?? (destructive ? "ghost" : "secondary")}
      className={cn(destructive && "text-destructive hover:bg-destructive/10 hover:text-destructive", className)}
      {...props}
    >
      {children}
    </Button>
  );

  // A disabled button gets no pointer or focus events, so the tooltip hangs
  // off a focusable wrapper that carries the reason.
  if (props.disabled && disabledReason) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span tabIndex={0} aria-label={`${label}: ${disabledReason}`} className="inline-flex">
            {button}
          </span>
        </TooltipTrigger>
        <TooltipContent>{disabledReason}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent>{tooltip ?? label}</TooltipContent>
    </Tooltip>
  );
}
