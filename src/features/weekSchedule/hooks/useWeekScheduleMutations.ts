import { useQueryClient } from "@tanstack/react-query";
import { useAppMutation } from "@/lib/hooks/common/useAppMutation";
import { queryKeys } from "@/lib/queryKeys";
import { CreateAssignmentDTO } from "@/features/assignment/types";
import { assignmentService } from "@/features/assignment/services/assignment.service";
import { masterShiftService } from "@/features/masterShift/services/masterShift.service";
import { subShiftService } from "@/features/subShift/services/subShift.service";
import { weekScheduleService } from "../services/weekSchedule.service";
import { OpenWeekDTO } from "../types";

/**
 * Every write on the week screen refetches the whole week (no optimistic
 * update - design.md Decision 2). Assignment/shift caches used by other
 * screens (my-calendars, my-availabilities: assignments, master shifts and
 * availability, whose status flips to ASSIGNED) are invalidated too.
 * Errors toast the API's own (Vietnamese) message via useAppMutation.
 */
const useRefreshWeek = () => {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: queryKeys.weekSchedule.all() }),
      qc.invalidateQueries({ queryKey: queryKeys.assignments.all() }),
      qc.invalidateQueries({ queryKey: queryKeys.masterShifts.all() }),
      qc.invalidateQueries({ queryKey: queryKeys.availability.all() }),
    ]).then(() => undefined);
};

export const useOpenWeek = () => {
  const refresh = useRefreshWeek();
  return useAppMutation((data: OpenWeekDTO) => weekScheduleService.openWeek(data), {
    onSuccess: refresh,
    successMessage: "Đã mở đăng ký tuần",
  });
};

export const usePublishWeek = () => {
  const refresh = useRefreshWeek();
  return useAppMutation(
    ({ branchId, weekStart }: { branchId: number; weekStart: string }) =>
      weekScheduleService.publishWeek(branchId, weekStart),
    { onSuccess: refresh, successMessage: "Đã chốt lịch — nhân viên đã thấy lịch" }
  );
};

export const useSetDayClosed = () => {
  const refresh = useRefreshWeek();
  return useAppMutation(
    ({ id, isClosed }: { id: number; isClosed: boolean }) => masterShiftService.setClosed(id, isClosed),
    { onSuccess: refresh }
  );
};

export const useSetKhungClosed = () => {
  const refresh = useRefreshWeek();
  return useAppMutation(
    ({ id, isClosed }: { id: number; isClosed: boolean }) => subShiftService.setClosed(id, isClosed),
    { onSuccess: refresh }
  );
};

export const useAssignToKhung = () => {
  const refresh = useRefreshWeek();
  return useAppMutation(
    (data: CreateAssignmentDTO) => assignmentService.create(data),
    { onSuccess: refresh }
  );
};

/** Sets (both times) or clears (`null` for both = cả khung) an assignment's planned window. */
export const useUpdateAssignmentWindow = () => {
  const refresh = useRefreshWeek();
  return useAppMutation(
    ({ id, plannedStartTime, plannedEndTime }: { id: number; plannedStartTime: string | null; plannedEndTime: string | null }) =>
      assignmentService.update(id, { plannedStartTime, plannedEndTime }),
    { onSuccess: refresh, successMessage: "Đã cập nhật giờ làm" }
  );
};

export const useUnassign = () => {
  const refresh = useRefreshWeek();
  return useAppMutation((id: number) => assignmentService.remove(id), { onSuccess: refresh });
};
