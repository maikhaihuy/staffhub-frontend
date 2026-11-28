import { createCrudService } from "@/lib/api/createCrudService";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import {
  CoverageRequirement,
  CreateCoverageRequirementDTO,
  UpdateCoverageRequirementDTO,
} from "../types";

const base = createCrudService<
  CoverageRequirement,
  CreateCoverageRequirementDTO,
  UpdateCoverageRequirementDTO
>(API_ENDPOINTS.COVERAGE_REQUIREMENTS.BASE);

export const coverageRequirementService = {
  ...base,
  listByBranch: (branchId: number) => base.list({ branchId }),
};
