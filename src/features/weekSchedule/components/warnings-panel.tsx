"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";
import { ScheduleWarning } from "../types";
import { dayShortLabel } from "../utils/week";
import { groupByDate, jumpToWarning } from "../utils/warnings";

interface WarningsPanelProps {
  warnings: ScheduleWarning[] | undefined;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  retrying: boolean;
}

const countLabel = (n: number) => (n === 0 ? "Không có cảnh báo" : `${n} cảnh báo`);

function PanelBody({ warnings, loading, error, onRetry, retrying }: WarningsPanelProps) {
  if (loading) {
    return (
      <div className="space-y-2 p-3" aria-busy="true">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex flex-wrap items-center gap-2 p-3 text-sm text-destructive">
        <span>Không tải được cảnh báo.</span>
        <Button size="sm" variant="outline" onClick={onRetry} disabled={retrying}>
          Thử lại
        </Button>
      </div>
    );
  }
  if (!warnings || warnings.length === 0) {
    return (
      <p className="flex items-center gap-2 p-3 text-sm text-muted-foreground">
        <CheckCircle2 className="h-4 w-4" />
        Không có cảnh báo
      </p>
    );
  }
  return (
    <div className="space-y-3 p-3">
      {groupByDate(warnings).map(([date, items]) => (
        <section key={date}>
          <h4 className="mb-1 text-xs font-semibold text-muted-foreground">{dayShortLabel(date)}</h4>
          <ul className="space-y-1">
            {items.map((w, i) => (
              <li key={`${w.code}-${w.subShiftId ?? ""}-${w.employeeId ?? ""}-${w.from ?? ""}-${i}`}>
                <button
                  type="button"
                  className="w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring"
                  onClick={() => jumpToWarning(w)}
                >
                  {w.message}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * Rule warnings of the shown week (P3, design D3): a right column from `lg`,
 * a collapsible block above the grid below it. Items jump to their cell.
 */
export function WarningsPanel(props: WarningsPanelProps) {
  const [open, setOpen] = useState(false);
  const n = props.warnings?.length ?? 0;
  const known = !props.loading && !props.error;
  const header = (
    <span className={cn("flex items-center gap-2 text-sm font-semibold", known && n > 0 && "text-destructive")}>
      <AlertTriangle className="h-4 w-4" />
      {known ? countLabel(n) : "Cảnh báo"}
    </span>
  );

  return (
    <>
      {/* Phone / tablet: collapsed by default, count always visible. */}
      <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg border lg:hidden">
        <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 p-3">
          {header}
          <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
        </CollapsibleTrigger>
        <CollapsibleContent className="max-h-72 overflow-y-auto border-t">
          <PanelBody {...props} />
        </CollapsibleContent>
      </Collapsible>

      {/* Desktop: a column beside the grid, sticky while the page scrolls. */}
      <aside
        aria-label="Cảnh báo"
        className="sticky top-16 hidden max-h-[calc(100vh-5rem)] overflow-y-auto rounded-lg border lg:block"
      >
        <div className="border-b p-3">{header}</div>
        <PanelBody {...props} />
      </aside>
    </>
  );
}
