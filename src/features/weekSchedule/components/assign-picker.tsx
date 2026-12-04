"use client";

import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/lib/hooks/use-mobile";
import { Employee } from "@/features/employee/types";
import { useAssignToKhung } from "../hooks";
import { WeekKhung } from "../types";
import { activeAvailabilities, formatWindow, khungRange } from "../utils/week";

interface AssignPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dayLabel: string;
  khung: WeekKhung | null;
  staff: Employee[];
}

function Row({
  name,
  hint,
  action,
}: {
  name: string;
  hint: string;
  action: ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 py-2">
      <span className="flex-1 truncate font-medium">{name}</span>
      <span className="w-24 text-sm text-muted-foreground">{hint}</span>
      {action}
    </li>
  );
}

/**
 * Registered people first (with `x` / `10-12`), then the branch's other
 * active staff as "Chưa đăng ký" (brief Q2). Already-assigned people are
 * listed but not selectable.
 */
function PickerBody({ khung, staff, onDone }: { khung: WeekKhung; staff: Employee[]; onDone: () => void }) {
  const { mutate: assign, isPending, variables } = useAssignToKhung();
  const assigned = new Set(khung.assignments.map((a) => a.employeeId));
  const registrants = activeAvailabilities(khung);
  const registeredIds = new Set(registrants.map((a) => a.employeeId));
  const others = staff.filter((e) => !registeredIds.has(e.id));
  const full = khung.maxAssignments != null && khung.assignments.length >= khung.maxAssignments;

  const pick = (employeeId: number, availabilityId?: number) =>
    assign({ employeeId, subShiftId: khung.id, availabilityId }, { onSuccess: onDone });

  const action = (employeeId: number, availabilityId?: number) =>
    assigned.has(employeeId) || full ? (
      <span className="w-16 text-right text-sm text-muted-foreground">
        {assigned.has(employeeId) ? "Đã xếp" : "Đủ người"}
      </span>
    ) : (
      <Button
        size="sm"
        className="w-16"
        disabled={isPending}
        onClick={() => pick(employeeId, availabilityId)}
      >
        {isPending && variables?.employeeId === employeeId ? "…" : "Xếp"}
      </Button>
    );

  return (
    <div className="max-h-[60vh] space-y-4 overflow-y-auto px-4 pb-4 sm:px-0">
      <section>
        <h4 className="text-sm font-semibold text-muted-foreground">Đã đăng ký</h4>
        {registrants.length === 0 ? (
          <p className="py-2 text-sm text-muted-foreground">Chưa có ai đăng ký khung này.</p>
        ) : (
          <ul className="divide-y">
            {registrants.map((a) => (
              <Row key={a.id} name={a.employeeName} hint={formatWindow(a)} action={action(a.employeeId, a.id)} />
            ))}
          </ul>
        )}
      </section>
      {others.length > 0 && (
        <section>
          <h4 className="text-sm font-semibold text-muted-foreground">Chưa đăng ký</h4>
          <ul className="divide-y">
            {others.map((e) => (
              <Row key={e.id} name={e.fullName} hint="Chưa đăng ký" action={action(e.id)} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function AssignPicker({ open, onOpenChange, dayLabel, khung, staff }: AssignPickerProps) {
  const isMobile = useIsMobile();
  if (!khung) return null;
  const title = `Xếp ca · ${dayLabel} · ${khung.title}`;
  const description = khungRange(khung);
  const body = <PickerBody khung={khung} staff={staff} onDone={() => onOpenChange(false)} />;

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
          </DrawerHeader>
          {body}
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  );
}
