import axios from "@/lib/api/axios";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { OpenWeekDTO, ScheduleWarning, WeekSchedule } from "../types";

export const weekScheduleService = {
  getWeek: async (branchId: number, weekStart: string): Promise<WeekSchedule> => {
    const res = await axios.get<WeekSchedule>(
      API_ENDPOINTS.SCHEDULES.WEEKS.BY_WEEK(weekStart),
      { params: { branchId } }
    );
    return res.data;
  },

  /** Rule warnings of the week (P3); `[]` for a week not opened. Never blocks anything. */
  getValidation: async (branchId: number, weekStart: string): Promise<ScheduleWarning[]> => {
    const res = await axios.get<ScheduleWarning[]>(
      API_ENDPOINTS.SCHEDULES.WEEKS.VALIDATION(weekStart),
      { params: { branchId } }
    );
    return res.data;
  },

  /** Idempotent: creates only the missing days of the week, all unpublished. */
  openWeek: async (data: OpenWeekDTO): Promise<WeekSchedule> => {
    const res = await axios.post<WeekSchedule>(API_ENDPOINTS.SCHEDULES.WEEKS.BASE, data);
    return res.data;
  },

  publishWeek: async (branchId: number, weekStart: string): Promise<WeekSchedule> => {
    const res = await axios.post<WeekSchedule>(
      API_ENDPOINTS.SCHEDULES.WEEKS.PUBLISH(weekStart),
      undefined,
      { params: { branchId } }
    );
    return res.data;
  },
};
