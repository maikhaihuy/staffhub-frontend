import { FormErrorSetter, useAppMutation } from "@/lib/hooks/common/useAppMutation";
import { queryKeys } from "@/lib/queryKeys";
import {
  SubShiftTemplate,
  CreateSubShiftTemplateDTO,
  UpdateSubShiftTemplateInput,
} from "../types";
import { subShiftTemplateService } from "../services/subShiftTemplate.service";

export const useCreateSubShiftTemplate = (
  branchId: number,
  masterShiftTemplateId: number,
  form?: FormErrorSetter
) =>
  useAppMutation<SubShiftTemplate, CreateSubShiftTemplateDTO>(
    (data) => subShiftTemplateService.create(data),
    {
      invalidateKey: queryKeys.subShiftTemplates.byMasterShiftTemplate(
        branchId,
        masterShiftTemplateId
      ),
      successMessage: "Đã thêm khung",
      form,
    }
  );

export const useUpdateSubShiftTemplate = (
  branchId: number,
  masterShiftTemplateId: number,
  form?: FormErrorSetter
) =>
  useAppMutation<SubShiftTemplate, UpdateSubShiftTemplateInput>(
    ({ id, ...data }) => subShiftTemplateService.update(id, data),
    {
      invalidateKey: queryKeys.subShiftTemplates.byMasterShiftTemplate(
        branchId,
        masterShiftTemplateId
      ),
      successMessage: "Đã cập nhật khung",
      form,
    }
  );

export const useDeleteSubShiftTemplate = (branchId: number, masterShiftTemplateId: number) =>
  useAppMutation<void, number>((id) => subShiftTemplateService.remove(id), {
    invalidateKey: queryKeys.subShiftTemplates.byMasterShiftTemplate(
      branchId,
      masterShiftTemplateId
    ),
    successMessage: "Đã xoá khung",
  });
