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
    // staleTime 0: coverage, khung limits and employee dates are edited on
    // other screens that don't invalidate this key - refetch on every visit.
    { enabled: enabled && !!branchId && !!weekStart, retry: false, staleTime: 0 }
  );
