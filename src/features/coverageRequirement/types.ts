import { z } from "zod";
import { coverageRequirementFormSchema, coverageRequirementSchema } from "./schemas";

export type CoverageRequirement = z.infer<typeof coverageRequirementSchema>;
export type CoverageRequirementFormValues = z.infer<typeof coverageRequirementFormSchema>;
export type CreateCoverageRequirementDTO = {
  branchId: number;
  daysOfWeek: number[];
  startTime: string;
  endTime: string;
  minHeadcount: number;
  note?: string | null;
};
export type UpdateCoverageRequirementDTO = Partial<CreateCoverageRequirementDTO>;
export type UpdateCoverageRequirementInput = UpdateCoverageRequirementDTO & { id: number };
