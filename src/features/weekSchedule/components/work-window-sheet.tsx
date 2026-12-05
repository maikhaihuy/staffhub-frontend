"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  TimeWindowFields,
  WindowDraft,
  draftFromWindow,
  sameWindow,
  windowFromDraft,
} from "@/components/schedule/time-window-fields";
import { WindowSheet } from "@/components/schedule/window-sheet";
import { useUpdateAssignmentWindow } from "../hooks";
import { WeekAssignment, WeekKhung } from "../types";
import { activeAvailabilities, formatWindowLong, khungRange } from "../utils/week";

interface WorkWindowSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dayLabel: string;
  khung: WeekKhung;
  assignment: WeekAssignment;
}

function SheetBody({ onOpenChange, khung, assignment }: Omit<WorkWindowSheetProps, "open" | "dayLabel">) {
  const initial =
    assignment.plannedStartTime && assignment.plannedEndTime
      ? { startTime: assignment.plannedStartTime, endTime: assignment.plannedEndTime }
      : null;
  const [draft, setDraft] = useState<WindowDraft>(() => draftFromWindow(khung, initial));
  const { mutate, isPending } = useUpdateAssignmentWindow();
  const next = windowFromDraft(khung, draft);
  const registration = activeAvailabilities(khung).find((a) => a.employeeId === assignment.employeeId);

  const save = () =>
    mutate(
      {
        id: assignment.id,
        // Cả khung clears the window: the API takes null for both.
        plannedStartTime: next?.startTime ?? null,
        plannedEndTime: next?.endTime ?? null,
      },
      { onSuccess: () => onOpenChange(false) }
    );

  return (
    <>
      <div className="space-y-3 py-2">
        {registration && (
          <p className="text-sm text-muted-foreground">
            Đăng ký: <span className="font-medium text-foreground">{formatWindowLong(registration)}</span>
          </p>
        )}
        <TimeWindowFields khung={khung} value={draft} onChange={setDraft} disabled={isPending} />
      </div>
      <div className="flex flex-col gap-2 pt-4 sm:flex-row sm:justify-end">
        <Button className="order-first sm:order-last" onClick={save} disabled={isPending || sameWindow(next, initial)}>
          {isPending ? "Đang lưu…" : "Lưu"}
        </Button>
        <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isPending}>
          Đóng
        </Button>
      </div>
    </>
  );
}

/** "Giờ làm": the planned window of one assignment (Cả khung / Một phần). */
export function WorkWindowSheet(props: WorkWindowSheetProps) {
  const { open, onOpenChange, dayLabel, khung, assignment } = props;
  return (
    <WindowSheet
      open={open}
      onOpenChange={onOpenChange}
      title={`Giờ làm · ${assignment.employeeName} · ${dayLabel} · ${khung.title} ${khungRange(khung)}`}
      description="Chọn cả khung, hoặc chỉ phần giờ người này làm."
    >
      {/* Remount per open so the draft starts from the saved window. */}
      {open && <SheetBody onOpenChange={onOpenChange} khung={khung} assignment={assignment} />}
    </WindowSheet>
  );
}
