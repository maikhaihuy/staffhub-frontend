"use client";

import { KeyboardEvent, MouseEvent, useState } from "react";
import { AlertTriangle, MoreVertical, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils/cn";
import { toDateOnlyString } from "@/lib/utils/dateTimeHelpers";
import { Employee } from "@/features/employee/types";
import { useSetDayClosed, useSetKhungClosed, useUnassign } from "../hooks";
import { WeekAssignment, WeekDay, WeekKhung } from "../types";
import { dateKey, dayShortLabel, formatWindow, khungColumns, khungRange, plannedWindow } from "../utils/week";
import { AssignPicker } from "./assign-picker";
import { WorkWindowSheet } from "./work-window-sheet";

export interface RosterPermissions {
  canAssign: boolean;
  canUnassign: boolean;
  /** `update assignments`: open "Giờ làm" from a chip. */
  canSetWindow: boolean;
  canCloseDay: boolean;
  canCloseKhung: boolean;
}

const stop = (e: MouseEvent | KeyboardEvent) => e.stopPropagation();

/** `Tên` for the whole khung, `Tên 10-12` with a planned window. */
const chipLabel = (a: WeekAssignment) =>
  a.plannedStartTime && a.plannedEndTime ? `${a.employeeName} ${formatWindow(plannedWindow(a))}` : a.employeeName;

function ClosedMenu({
  closed,
  closeLabel,
  disabled,
  onToggle,
  label,
}: {
  closed: boolean;
  closeLabel: string;
  disabled: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={stop} onKeyDown={stop}>
        <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" aria-label={label} disabled={disabled}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={stop}>
        <DropdownMenuItem onSelect={onToggle}>{closed ? "Mở lại" : closeLabel}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function KhungCell({
  day,
  khung,
  perms,
  onPick,
}: {
  day: WeekDay;
  khung: WeekKhung;
  perms: RosterPermissions;
  onPick: () => void;
}) {
  const { mutate: unassign, isPending: removing } = useUnassign();
  const { mutate: setClosed, isPending: closing } = useSetKhungClosed();
  const [editing, setEditing] = useState<WeekAssignment | null>(null);
  const menu = perms.canCloseKhung && (
    <ClosedMenu
      closed={khung.isClosed}
      closeLabel="Nghỉ"
      label={`Tuỳ chọn khung ${khung.title} ${dayShortLabel(day.workDate)}`}
      disabled={closing}
      onToggle={() => setClosed({ id: khung.id, isClosed: !khung.isClosed })}
    />
  );

  if (khung.isClosed) {
    return (
      <div className="flex min-h-14 items-center justify-between gap-1 rounded-md bg-muted/70 px-2 text-sm text-muted-foreground">
        <span className="flex-1 text-center">Nghỉ</span>
        {menu}
      </div>
    );
  }

  const count = khung.assignments.length;
  const required = khung.requiredHeadcount;
  const under = required != null && count < required;
  const clickable = perms.canAssign;

  return (
    <div
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      aria-label={clickable ? `Xếp ca ${dayShortLabel(day.workDate)} ${khung.title}` : undefined}
      onClick={clickable ? onPick : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onPick();
              }
            }
          : undefined
      }
      className={cn(
        "flex min-h-14 flex-col gap-1 rounded-md border border-transparent p-1.5",
        clickable && "cursor-pointer hover:border-border hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-ring",
        under && "bg-amber-50"
      )}
    >
      <div className="flex flex-wrap gap-1">
        {khung.assignments.map((a) => (
          <span
            key={a.id}
            className="inline-flex items-center gap-0.5 rounded-full bg-primary/10 py-0.5 pl-2 pr-0.5 text-xs font-medium text-foreground"
          >
            {perms.canSetWindow ? (
              <button
                type="button"
                aria-label={`Giờ làm của ${a.employeeName}`}
                className="rounded-full hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditing(a);
                }}
                onKeyDown={stop}
              >
                {chipLabel(a)}
              </button>
            ) : (
              chipLabel(a)
            )}
            {perms.canUnassign && (
              <button
                type="button"
                aria-label={`Bỏ ${a.employeeName} khỏi ca`}
                disabled={removing}
                className="rounded-full p-0.5 hover:bg-primary/20 disabled:opacity-50"
                onClick={(e) => {
                  e.stopPropagation();
                  unassign(a.id);
                }}
                onKeyDown={stop}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-end gap-1">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 text-xs tabular-nums",
            under ? "font-semibold text-amber-700" : "text-muted-foreground"
          )}
        >
          {under && <AlertTriangle className="h-3 w-3" />}
          {required != null ? `${count}/${required}` : count}
        </span>
        {menu}
      </div>
      {editing && (
        // React events bubble through the dialog's portal: keep clicks and
        // keys inside the sheet from reaching this cell's "open picker".
        <span className="contents" onClick={stop} onKeyDown={stop}>
          <WorkWindowSheet
            open
            onOpenChange={(open) => !open && setEditing(null)}
            dayLabel={dayShortLabel(day.workDate)}
            khung={khung}
            assignment={khung.assignments.find((a) => a.id === editing.id) ?? editing}
          />
        </span>
      )}
    </div>
  );
}

/** Tab Lịch: day rows × khung columns (like the sheet's `Lịch kế hoạch`). */
export function RosterGrid({
  days,
  staff,
  perms,
}: {
  days: WeekDay[];
  staff: Employee[];
  perms: RosterPermissions;
}) {
  const columns = khungColumns(days);
  const today = toDateOnlyString(new Date());
  const [picking, setPicking] = useState<{ dayId: number; khungId: number } | null>(null);
  const { mutate: setDayClosed, isPending: closingDay } = useSetDayClosed();

  // Read the khung from the latest data so the picker reflects refetches.
  const pickedDay = picking ? days.find((d) => d.id === picking.dayId) : undefined;
  const pickedKhung = pickedDay?.subShifts.find((k) => k.id === picking?.khungId) ?? null;

  return (
    <>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="sticky left-0 z-10 min-w-24 bg-muted p-2 text-left font-medium" />
              {columns.map((c) => (
                <th key={c.title} className="min-w-36 p-2 text-left font-medium">
                  <div>{c.title}</div>
                  <div className="text-xs font-normal text-muted-foreground">{khungRange(c)}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((day) => {
              const isToday = dateKey(day.workDate) === today;
              return (
                <tr key={day.id} className={cn("border-b last:border-0", isToday && "bg-primary/5")}>
                  <th
                    scope="row"
                    className={cn(
                      "sticky left-0 z-10 bg-background p-2 text-left align-top font-medium",
                      isToday && "bg-primary/10 text-primary"
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="whitespace-nowrap">{dayShortLabel(day.workDate)}</span>
                      {perms.canCloseDay && (
                        <ClosedMenu
                          closed={day.isClosed}
                          closeLabel="Đóng cửa"
                          label={`Tuỳ chọn ngày ${dayShortLabel(day.workDate)}`}
                          disabled={closingDay}
                          onToggle={() => setDayClosed({ id: day.id, isClosed: !day.isClosed })}
                        />
                      )}
                    </div>
                  </th>
                  {day.isClosed ? (
                    <td colSpan={columns.length} className="p-1.5">
                      <div className="flex min-h-14 items-center justify-center rounded-md bg-muted/70 text-muted-foreground">
                        Đóng cửa
                      </div>
                    </td>
                  ) : (
                    columns.map((c) => {
                      const khung = day.subShifts.find((k) => k.title === c.title);
                      return (
                        <td key={c.title} className="p-1 align-top">
                          {khung ? (
                            <KhungCell
                              day={day}
                              khung={khung}
                              perms={perms}
                              onPick={() => setPicking({ dayId: day.id, khungId: khung.id })}
                            />
                          ) : (
                            <div className="flex min-h-14 items-center justify-center text-muted-foreground">—</div>
                          )}
                        </td>
                      );
                    })
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <AssignPicker
        open={!!pickedKhung}
        onOpenChange={(open) => !open && setPicking(null)}
        dayLabel={pickedDay ? dayShortLabel(pickedDay.workDate) : ""}
        khung={pickedKhung}
        staff={staff}
      />
    </>
  );
}
