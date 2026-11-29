import { FormErrorSetter, useAppMutation } from "@/lib/hooks/common/useAppMutation";
import { useAppQuery } from "@/lib/hooks/common/useAppQuery";
import { queryKeys } from "@/lib/queryKeys";
import { branchScheduleConfigService } from "../services/branchScheduleConfig.service";
import { BranchScheduleConfig, BranchScheduleConfigFormValues } from "../types";

export const useGetBranchScheduleConfig = (branchId: number) =>
  useAppQuery<BranchScheduleConfig | null>(
    queryKeys.branchScheduleConfigs.byBranch(branchId),
    () => branchScheduleConfigService.getByBranch(branchId),
    { enabled: !!branchId }
  );

/** Creates the branch's config on first save, updates it afterwards. */
export const useSaveBranchScheduleConfig = (
  branchId: number,
  existing: BranchScheduleConfig | null | undefined,
  form?: FormErrorSetter
) =>
  useAppMutation<BranchScheduleConfig, BranchScheduleConfigFormValues>(
    (data) =>
      existing
        ? branchScheduleConfigService.update(existing.id, data)
        : branchScheduleConfigService.create({ branchId, ...data }),
    {
      invalidateKey: queryKeys.branchScheduleConfigs.byBranch(branchId),
      successMessage: "Đã lưu cấu hình",
      form,
    }
  );
