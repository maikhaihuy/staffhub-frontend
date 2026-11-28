import { FormErrorSetter, useAppMutation } from "@/lib/hooks/common/useAppMutation";
import { useAppQuery } from "@/lib/hooks/common/useAppQuery";
import { queryKeys } from "@/lib/queryKeys";
import { coverageRequirementService } from "../services/coverageRequirement.service";
import {
  CoverageRequirement,
  CreateCoverageRequirementDTO,
  UpdateCoverageRequirementInput,
} from "../types";

export const useGetCoverageRequirements = (branchId: number) =>
  useAppQuery<CoverageRequirement[]>(
    queryKeys.coverageRequirements.byBranch(branchId),
    () => coverageRequirementService.listByBranch(branchId),
    { enabled: !!branchId }
  );

export const useCreateCoverageRequirement = (branchId: number, form?: FormErrorSetter) =>
  useAppMutation<CoverageRequirement, CreateCoverageRequirementDTO>(
    (data) => coverageRequirementService.create(data),
    {
      invalidateKey: queryKeys.coverageRequirements.byBranch(branchId),
      successMessage: "Đã thêm định mức",
      form,
    }
  );

export const useUpdateCoverageRequirement = (branchId: number, form?: FormErrorSetter) =>
  useAppMutation<CoverageRequirement, UpdateCoverageRequirementInput>(
    ({ id, ...data }) => coverageRequirementService.update(id, data),
    {
      invalidateKey: queryKeys.coverageRequirements.byBranch(branchId),
      successMessage: "Đã cập nhật định mức",
      form,
    }
  );

export const useDeleteCoverageRequirement = (branchId: number) =>
  useAppMutation<void, number>((id) => coverageRequirementService.remove(id), {
    invalidateKey: queryKeys.coverageRequirements.byBranch(branchId),
    successMessage: "Đã xoá định mức",
  });
