import { useAppMutation } from "@/lib/hooks/common/useAppMutation";
import { MasterShift, CreateMasterShiftDTO, UpdateMasterShiftInput } from "../types";
import { masterShiftService } from "../services/masterShift.service";

// Partial key match invalidates every list variant (any branchId/from/to combo).
const LIST_KEY = ["masterShifts", "list"];

export const useCreateMasterShift = () =>
  useAppMutation<MasterShift, CreateMasterShiftDTO>(
    (data) => masterShiftService.create(data),
    { invalidateKey: LIST_KEY, successMessage: "Đã tạo ca" }
  );

export const useUpdateMasterShift = () =>
  useAppMutation<MasterShift, UpdateMasterShiftInput>(
    ({ id, ...data }) => masterShiftService.update(id, data),
    { invalidateKey: LIST_KEY, successMessage: "Đã cập nhật ca" }
  );

export const useDeleteMasterShift = () =>
  useAppMutation<void, number>((id) => masterShiftService.remove(id), {
    invalidateKey: LIST_KEY,
    successMessage: "Đã xoá ca",
  });
