import axios from "@/lib/api/axios";
import { createCrudService } from "@/lib/api/createCrudService";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { SubShift, CreateSubShiftDTO, UpdateSubShiftDTO } from "../types";

const base = createCrudService<SubShift, CreateSubShiftDTO, UpdateSubShiftDTO>(
  API_ENDPOINTS.SUB_SHIFTS.BASE
);

export const subShiftService = {
  ...base,
  listByMasterShift: (masterShiftId: number) => base.list({ masterShiftId }),

  /** Đóng cửa (day) / Nghỉ (khung) or reopen. 409 while it has assignments. */
  setClosed: async (id: number, isClosed: boolean): Promise<SubShift> => {
    const res = await axios.patch<SubShift>(API_ENDPOINTS.SUB_SHIFTS.CLOSED(id), { isClosed });
    return res.data;
  },
};
