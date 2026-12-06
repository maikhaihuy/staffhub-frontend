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

/** Changes a REGISTERED row's window: both times, or both `null` for the whole khung. */
export const useUpdateAvailabilityWindow = () =>
  useAppMutation<
    Availability,
    { id: number; startTime: string; endTime: string } | { id: number; startTime: null; endTime: null }
  >(
    ({ id, ...window }) => availabilityService.update(id, window),
    {
      invalidateKey: queryKeys.availability.all(),
      successMessage: "Đã cập nhật đăng ký",
    }
  );

export const useDeleteAvailability = () =>
  useAppMutation<void, number>((id) => availabilityService.remove(id), {
    invalidateKey: queryKeys.availability.all(),
    successMessage: "Đã huỷ đăng ký",
  });
