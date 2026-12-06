"use client";

import { useState } from "react";
import { CalendarPlus, Lock, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils/cn";
import { useGetMasterShiftTemplatesByBranch } from "@/features/masterShiftTemplate/hooks";
import { useOpenWeek, usePublishWeek } from "../hooks";
import { WeekSchedule, WeekStatus } from "../types";
import { addDays, ddmm, formatDeadline, WEEK_STATUS_LABEL } from "../utils/week";

const STATUS_STYLE: Record<WeekStatus, string> = {
  NOT_OPENED: "bg-muted text-muted-foreground border-border",
  DRAFT: "bg-amber-100 text-amber-800 border-amber-200",
  PARTIAL: "bg-sky-100 text-sky-800 border-sky-200",
  PUBLISHED: "bg-green-100 text-green-800 border-green-200",
};

export const weekRangeLabel = (monday: string) => `${ddmm(monday)} – ${ddmm(addDays(monday, 6))}`;

export function WeekStatusChip({ status }: { status: WeekStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", STATUS_STYLE[status])}>
      {WEEK_STATUS_LABEL[status]}
    </Badge>
  );
}

/** Opens the week; asks for the template first when the branch has several active ones. */
export function OpenWeekButton({
  branchId,
  weekStart,
  className,
}: {
  branchId: number;
  weekStart: string;
  className?: string;
}) {
  const { data: templates, isLoading: loadingTemplates } = useGetMasterShiftTemplatesByBranch(branchId);
  const active = (templates ?? []).filter((t) => t.status === "ACTIVE");
  const [picking, setPicking] = useState(false);
  const { mutate: openWeek, isPending } = useOpenWeek();

  const open = (masterShiftTemplateId?: number) =>
    openWeek(
      { branchId, weekStart, masterShiftTemplateId },
      { onSettled: () => setPicking(false) }
    );

  return (
    <>
      <Button
        className={className}
        // Wait for the template list, else a multi-template branch gets a 400
        // instead of the chooser.
        disabled={isPending || loadingTemplates}
        onClick={() => (active.length > 1 ? setPicking(true) : open())}
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarPlus className="h-4 w-4" />}
        Mở đăng ký tuần
      </Button>
      <Dialog open={picking} onOpenChange={setPicking}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chọn mẫu ca</DialogTitle>
            <DialogDescription>
              Chi nhánh có nhiều mẫu ca đang dùng. Tuần {weekRangeLabel(weekStart)} sẽ mở theo mẫu bạn chọn.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            {active.map((t) => (
              <Button
                key={t.id}
                variant="outline"
                className="justify-start"
                disabled={isPending}
                onClick={() => open(t.id)}
              >
                {t.name}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function PublishWeekButton({
  branchId,
  weekStart,
  className,
  warningCount,
}: {
  branchId: number;
  weekStart: string;
  className?: string;
  /** Warnings left (P3); undefined while unknown → nothing added. Never blocks. */
  warningCount?: number;
}) {
  const [confirming, setConfirming] = useState(false);
  const { mutate: publish, isPending } = usePublishWeek();

  return (
    <>
      <Button className={className} onClick={() => setConfirming(true)} disabled={isPending}>
        <Lock className="h-4 w-4" />
        Chốt lịch
      </Button>
      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chốt lịch tuần {weekRangeLabel(weekStart)}?</DialogTitle>
            <DialogDescription>
              Nhân viên sẽ thấy lịch ngay.
              {!!warningCount && (
                <span className="font-medium text-destructive"> Còn {warningCount} cảnh báo đỏ.</span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirming(false)} disabled={isPending}>
              Huỷ
            </Button>
            <Button
              disabled={isPending}
              onClick={() =>
                publish({ branchId, weekStart }, { onSettled: () => setConfirming(false) })
              }
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Chốt lịch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Status chip, deadline, "Mới mở n/7 ngày", and the week's primary action. */
export function WeekHeader({
  branchId,
  weekStart,
  week,
  status,
  canOpen,
  canPublish,
  warningCount,
}: {
  branchId: number;
  weekStart: string;
  week: WeekSchedule;
  status: WeekStatus;
  canOpen: boolean;
  canPublish: boolean;
  warningCount?: number;
}) {
  const opened = week.days.length;
  const hasUnpublished = week.days.some((d) => !d.publishedAt);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <WeekStatusChip status={status} />
      {opened > 0 && (
        <span className="text-sm text-muted-foreground">
          {week.registrationClosed
            ? "Đã hết hạn đăng ký"
            : `Hạn đăng ký: ${formatDeadline(week.registrationDeadline)}`}
        </span>
      )}
      {opened > 0 && opened < 7 && (
        <span className="text-sm text-muted-foreground">· Mới mở {opened}/7 ngày</span>
      )}
      <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto">
        {opened > 0 && opened < 7 && canOpen && (
          <OpenWeekButton branchId={branchId} weekStart={weekStart} className="flex-1 sm:flex-none" />
        )}
        {opened > 0 && hasUnpublished && canPublish && (
          <PublishWeekButton
            branchId={branchId}
            weekStart={weekStart}
            warningCount={warningCount}
            className="flex-1 sm:flex-none"
          />
        )}
      </div>
    </div>
  );
}
