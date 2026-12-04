import { useQueryClient } from "@tanstack/react-query";
import { useAppMutation } from "@/lib/hooks/common/useAppMutation";
import { queryKeys } from "@/lib/queryKeys";
import { Availability, CreateAvailabilityDTO } from "../types";
import { availabilityService } from "../services/availability.service";

export const useCreateAvailability = () =>
  useAppMutation<Availability, CreateAvailabilityDTO>(
    (data) => availabilityService.create(data),
    {
      invalidateKey: queryKeys.availability.all(),
      successMessage: "Đã đăng ký ca",
    }
  );

/** Changes a REGISTERED row's partial window (both times are required). */
export const useUpdateAvailabilityWindow = () =>
  useAppMutation<Availability, { id: number; startTime: string; endTime: string }>(
    ({ id, ...window }) => availabilityService.update(id, window),
    {
      invalidateKey: queryKeys.availability.all(),
      successMessage: "Đã cập nhật đăng ký",
    }
  );

/**
 * Một phần → Cả khung. `PATCH /availability` can't clear a window (a missing
 * or null time leaves it unchanged), so the row is deleted and re-created
 * without times - design.md Decision 3. One toast for the whole change.
 */
export const useResetAvailabilityToWholeKhung = () => {
  const qc = useQueryClient();
  return useAppMutation<Availability, { id: number; employeeId: number; subShiftId: number }>(
    async ({ id, employeeId, subShiftId }) => {
      await availabilityService.remove(id);
      return availabilityService.create({ employeeId, subShiftId });
    },
    {
      successMessage: "Đã cập nhật đăng ký",
      // Refetch on failure too: the DELETE may have gone through before the
      // POST failed, and the block must then show "Đăng ký" again.
      onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.availability.all() }),
    }
  );
};

export const useDeleteAvailability = () =>
  useAppMutation<void, number>((id) => availabilityService.remove(id), {
    invalidateKey: queryKeys.availability.all(),
    successMessage: "Đã huỷ đăng ký",
  });
