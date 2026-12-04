/**
 * Backend `WeekScheduleResponseDto` (GET /schedules/weeks/:weekStart). Dates
 * arrive as ISO strings; `startTime`/`endTime` are floating wall-clock times
 * (UTC components) - render with `getTime()`. `workDate` is UTC midnight of
 * a @db.Date - read it with UTC getters.
 */
export type WorkSlotStatus = "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "ABSENT";
export type AvailabilityStatus = "REGISTERED" | "ASSIGNED" | "CANCELLED";

export interface WeekAssignment {
  id: number;
  employeeId: number;
  employeeName: string;
  availabilityId: number | null;
  /** Planned window inside the khung (floating); null = whole khung. */
  plannedStartTime: string | null;
  plannedEndTime: string | null;
  status: WorkSlotStatus;
  note: string | null;
}

export interface WeekAvailability {
  id: number;
  employeeId: number;
  employeeName: string;
  /** null = whole khung */
  startTime: string | null;
  endTime: string | null;
  status: AvailabilityStatus;
  note: string | null;
}

export interface WeekKhung {
  id: number;
  title: string;
  type: "MAIN" | "SUPPORT";
  startTime: string;
  endTime: string;
  requiredHeadcount: number | null;
  maxAssignments: number | null;
  isClosed: boolean;
  note: string | null;
  assignments: WeekAssignment[];
  availabilities: WeekAvailability[];
}

export interface WeekDay {
  id: number;
  workDate: string;
  title: string;
  startTime: string;
  endTime: string;
  note: string | null;
  publishedAt: string | null;
  isClosed: boolean;
  subShifts: WeekKhung[];
}

export interface WeekSchedule {
  branchId: number;
  weekStart: string;
  weekEnd: string;
  /** Floating wall-clock (UTC components). */
  registrationDeadline: string;
  registrationClosed: boolean;
  /** Only opened days; absent days were never opened. */
  days: WeekDay[];
}

export interface OpenWeekDTO {
  branchId: number;
  weekStart: string;
  masterShiftTemplateId?: number;
}

export type WeekStatus = "NOT_OPENED" | "DRAFT" | "PARTIAL" | "PUBLISHED";
