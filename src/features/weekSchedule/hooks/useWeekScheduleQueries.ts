import { queryKeys } from "@/lib/queryKeys";
import { useAppQuery } from "@/lib/hooks/common/useAppQuery";
import { weekScheduleService } from "../services/weekSchedule.service";
import { WeekSchedule } from "../types";

export const useGetWeekSchedule = (branchId: number, weekStart: string) =>
  useAppQuery<WeekSchedule>(
    queryKeys.weekSchedule.byWeek(branchId, weekStart),
    () => weekScheduleService.getWeek(branchId, weekStart),
    { enabled: !!branchId && !!weekStart, retry: false }
  );
