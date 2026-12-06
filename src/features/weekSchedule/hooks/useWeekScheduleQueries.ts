import { queryKeys } from "@/lib/queryKeys";
import { useAppQuery } from "@/lib/hooks/common/useAppQuery";
import { weekScheduleService } from "../services/weekSchedule.service";
import { ScheduleWarning, WeekSchedule } from "../types";

export const useGetWeekSchedule = (branchId: number, weekStart: string) =>
  useAppQuery<WeekSchedule>(
    queryKeys.weekSchedule.byWeek(branchId, weekStart),
    () => weekScheduleService.getWeek(branchId, weekStart),
    { enabled: !!branchId && !!weekStart, retry: false }
  );

/** Refetched by every week write: its key shares the `weekSchedule` prefix. */
export const useGetWeekValidation = (branchId: number, weekStart: string, enabled: boolean) =>
  useAppQuery<ScheduleWarning[]>(
    queryKeys.weekSchedule.validation(branchId, weekStart),
    () => weekScheduleService.getValidation(branchId, weekStart),
    { enabled: enabled && !!branchId && !!weekStart, retry: false }
  );
