"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  TimeWindow,
  TimeWindowFields,
  WindowDraft,
  draftFromWindow,
  sameWindow,
  windowFromDraft,
} from "@/components/schedule/time-window-fields";
import { WindowSheet } from "@/components/schedule/window-sheet";
import { Availability } from "@/features/availability/types";
import { SubShiftLite } from "@/features/subShift/types";
import {
  useCreateAvailability,
  useDeleteAvailability,
  useResetAvailabilityToWholeKhung,
  useUpdateAvailabilityWindow,
} from "@/features/availability/hooks/useAvailabilityMutations";
import { dayShortLabel, khungRange } from "@/features/weekSchedule/utils/week";
import { getErrorCode } from "@/lib/api/errors";

/** The stored window of a registration; `null` = cả khung. */
export const availabilityWindow = (a: Pick<Availability, "startTime" | "endTime">): TimeWindow =>
  a.startTime && a.endTime ? { startTime: a.startTime, endTime: a.endTime } : null;

interface RegistrationSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeId: number;
  subShift: SubShiftLite;
  /** Present when editing a REGISTERED row ("Thay đổi"). */
  availability?: Availability;
  /** Called when the API answers REGISTRATION_CLOSED, so the page can lock the week. */
  onRegistrationClosed: () => void;
}

/**
 * Đăng ký / Thay đổi sheet: Cả khung or Một phần (Vào / Ra). Save paths
 * (design.md "Staff — registration sheet", Decision 3):
 * - new → POST, with times only for Một phần;
 * - edit to another partial window → PATCH with both times;
 * - edit Một phần → Cả khung → DELETE then POST without times;
 * - Huỷ đăng ký → DELETE.
 */
function SheetBody({
  onOpenChange,
  employeeId,
  subShift,
  availability,
  onRegistrationClosed,
}: Omit<RegistrationSheetProps, "open">) {
  const initial = availability ? availabilityWindow(availability) : null;
  const [draft, setDraft] = useState<WindowDraft>(() => draftFromWindow(subShift, initial));

  const create = useCreateAvailability();
  const update = useUpdateAvailabilityWindow();
  const reset = useResetAvailabilityToWholeKhung();
  const remove = useDeleteAvailability();
  const pending = create.isPending || update.isPending || reset.isPending || remove.isPending;

  const next = windowFromDraft(subShift, draft);
  const unchanged = !!availability && sameWindow(next, initial);

  const handlers = {
    onSuccess: () => onOpenChange(false),
    onError: (error: unknown) => {
      // Other refusals (SHIFT_CLOSED, BRANCH_NOT_MEMBER, …) keep the sheet
      // open; useAppMutation already toasts the API's Vietnamese message.
      if (getErrorCode(error) === "REGISTRATION_CLOSED") {
        onRegistrationClosed();
        onOpenChange(false);
      }
    },
  };

  const save = () => {
    if (!availability) {
      create.mutate({ employeeId, subShiftId: subShift.id, ...(next ?? {}) }, handlers);
    } else if (next) {
      update.mutate({ id: availability.id, ...next }, handlers);
    } else {
      reset.mutate({ id: availability.id, employeeId, subShiftId: subShift.id }, handlers);
    }
  };

  return (
    <>
      <div className="py-2">
        <TimeWindowFields khung={subShift} value={draft} onChange={setDraft} disabled={pending} />
      </div>
      <div className="flex flex-col gap-2 pt-4 sm:flex-row sm:justify-end">
        <Button className="order-first sm:order-last" onClick={save} disabled={pending || unchanged}>
          {pending ? "Đang lưu…" : "Lưu"}
        </Button>
        <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={pending}>
          Đóng
        </Button>
        {availability && (
          <Button
            variant="outline"
            className="text-destructive sm:order-first sm:mr-auto"
            disabled={pending}
            onClick={() => remove.mutate(availability.id, handlers)}
          >
            Huỷ đăng ký
          </Button>
        )}
      </div>
    </>
  );
}

export function RegistrationSheet(props: RegistrationSheetProps) {
  const { open, onOpenChange, subShift, availability } = props;
  return (
    <WindowSheet
      open={open}
      onOpenChange={onOpenChange}
      title={`${availability ? "Thay đổi" : "Đăng ký"} · ${dayShortLabel(subShift.startTime)} · ${subShift.title} ${khungRange(subShift)}`}
      description="Chọn cả khung, hoặc chỉ phần giờ bạn đi làm được."
    >
      {/* Remount per open so the draft starts from the saved window. */}
      {open && <SheetBody {...props} />}
    </WindowSheet>
  );
}
