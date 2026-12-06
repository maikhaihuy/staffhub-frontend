"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Availability } from "@/features/availability/types";
import { SubShiftLite } from "@/features/subShift/types";
import { DRAFT_LABEL, formatWindowLong, isDraftDay } from "@/features/weekSchedule/utils/week";
import { ClockCheck, ClockPlus } from "lucide-react";
import { RegistrationSheet } from "./registration-sheet";

const STATUS_UI: Record<
  Availability["status"] & string,
  { label: string; className: string; icon: typeof ClockPlus }
> = {
  REGISTERED: {
    label: "Đã đăng ký, chờ xếp ca",
    className: "bg-orange-100 text-orange-800 border-orange-200",
    icon: ClockPlus,
  },
  ASSIGNED: {
    label: "Đã được xếp ca",
    className: "bg-green-100 text-green-800 border-green-200",
    icon: ClockCheck,
  },
  CANCELLED: {
    label: "Đã huỷ",
    className: "bg-gray-100 text-gray-800 border-gray-200",
    icon: ClockPlus,
  },
};

export default function AvailabilityItem({
  employeeId,
  subShift,
  availability,
  closed = null,
  locked = false,
  onRegistrationClosed,
}: {
  employeeId: number;
  subShift: SubShiftLite;
  availability?: Availability;
  /** Manager closed the whole day (Đóng cửa) or this khung (Nghỉ). */
  closed?: "day" | "khung" | null;
  /** The API refused this week with REGISTRATION_CLOSED: no Đăng ký / Thay đổi. */
  locked?: boolean;
  onRegistrationClosed: () => void;
}) {
  const [open, setOpen] = useState(false);
  const status = availability?.status ? STATUS_UI[availability.status] : null;
  const StatusIcon = status?.icon;

  // The khung's hours are in the grid's row label (issue #46), so the block
  // carries only the state, the registered window and one action.
  return (
    <div className="space-y-2 flex flex-col justify-center">
      {status && StatusIcon && (
        <Badge
          className={`w-full flex-row justify-center gap-1 p-2 whitespace-normal text-center ${status.className}`}
        >
          <StatusIcon className="h-3 w-3" />
          <span>{status.label}</span>
        </Badge>
      )}
      {availability && availability.status !== "CANCELLED" && (
        <p className="text-center text-xs text-muted-foreground tabular-nums">
          {formatWindowLong(availability)}
        </p>
      )}
      {availability?.status === "ASSIGNED" && isDraftDay(availability.subShift?.masterShift) && (
        <p className="text-center text-xs text-muted-foreground">{DRAFT_LABEL}</p>
      )}
      <div className="w-full flex flex-row justify-center gap-2">
        {closed ? (
          <div className="w-full rounded-md bg-muted py-1 px-2 text-center text-xs font-medium text-muted-foreground">
            {closed === "day" ? "Đóng cửa" : "Nghỉ"}
          </div>
        ) : !availability ? (
          <Button size="sm" variant="outline" onClick={() => setOpen(true)} disabled={locked} className="w-full">
            Đăng ký
          </Button>
        ) : availability.status === "REGISTERED" ? (
          // ASSIGNED means a Manager already built a shift from it - changing
          // it then is a change-request workflow, out of scope.
          <Button size="sm" variant="outline" onClick={() => setOpen(true)} disabled={locked} className="w-full">
            Thay đổi
          </Button>
        ) : null}
      </div>
      <RegistrationSheet
        open={open}
        onOpenChange={setOpen}
        employeeId={employeeId}
        subShift={subShift}
        availability={availability}
        onRegistrationClosed={onRegistrationClosed}
      />
    </div>
  );
}
