import { Employee } from "@/features/employee/types";
import { getTime } from "@/lib/utils/dateTimeHelpers";
import { WeekAvailability, WeekDay, WeekKhung, WeekSchedule, WeekStatus } from "../types";

const DAY_LABEL = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const DAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

const pad = (n: number) => n.toString().padStart(2, "0");

/** `YYYY-MM-DD` of a backend @db.Date (UTC midnight ISO). */
export const dateKey = (iso: string) => iso.slice(0, 10);

/** `dd/MM` from a `YYYY-MM-DD` or a UTC-midnight ISO date. */
export const ddmm = (isoOrKey: string) => {
  const [, m, d] = isoOrKey.slice(0, 10).split("-");
  return `${d}/${m}`;
};

/** "T2 07/12" for a day row; workDate read with UTC getters. */
export const dayShortLabel = (workDate: string) => {
  const d = new Date(`${dateKey(workDate)}T00:00:00.000Z`);
  return `${DAY_SHORT[d.getUTCDay()]} ${ddmm(workDate)}`;
};

/** Monday (`YYYY-MM-DD`) of the week containing a `YYYY-MM-DD` date. */
export const mondayOf = (key: string) => {
  const d = new Date(`${key}T00:00:00.000Z`);
  const offset = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - offset);
  return d.toISOString().slice(0, 10);
};

export const addDays = (key: string, days: number) => {
  const d = new Date(`${key}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export const weekStatus = (week: WeekSchedule | undefined): WeekStatus => {
  const days = week?.days ?? [];
  if (days.length === 0) return "NOT_OPENED";
  const published = days.filter((d) => d.publishedAt).length;
  if (published === 0) return "DRAFT";
  if (published === 7 && days.length === 7) return "PUBLISHED";
  return "PARTIAL";
};

export const WEEK_STATUS_LABEL: Record<WeekStatus, string> = {
  NOT_OPENED: "Chưa mở",
  DRAFT: "Nháp",
  PARTIAL: "Chốt một phần",
  PUBLISHED: "Đã chốt",
};

/** "hết Thứ 7 05/12" when the deadline is a midnight, else "Thứ 7 05/12 20:00". */
export const formatDeadline = (iso: string) => {
  const d = new Date(iso);
  if (d.getUTCHours() === 0 && d.getUTCMinutes() === 0) {
    const prev = new Date(d.getTime() - 24 * 60 * 60 * 1000);
    return `hết ${DAY_LABEL[prev.getUTCDay()]} ${pad(prev.getUTCDate())}/${pad(prev.getUTCMonth() + 1)}`;
  }
  return `${DAY_LABEL[d.getUTCDay()]} ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)} ${getTime(d)}`;
};

/** "10" for 10:00, "10:30" otherwise. */
const shortTime = (iso: string) => {
  const t = getTime(new Date(iso));
  return t.endsWith(":00") ? String(Number(t.slice(0, 2))) : t;
};

/** `x` for a whole-khung registration, `10-12` for a custom window. */
export const formatWindow = (a: Pick<WeekAvailability, "startTime" | "endTime">) =>
  a.startTime && a.endTime ? `${shortTime(a.startTime)}-${shortTime(a.endTime)}` : "x";

export const khungRange = (k: Pick<WeekKhung, "startTime" | "endTime">) =>
  `${getTime(new Date(k.startTime))}–${getTime(new Date(k.endTime))}`;

export const activeAvailabilities = (k: WeekKhung) =>
  k.availabilities.filter((a) => a.status !== "CANCELLED");

const khungHours = (k: WeekKhung) => {
  const ms = new Date(k.endTime).getTime() - new Date(k.startTime).getTime();
  // A khung crossing midnight would be negative; wrap it.
  return (ms < 0 ? ms + 24 * 3_600_000 : ms) / 3_600_000;
};

/** Σ whole-khung hours per employee over the week, most hours first. */
export const weeklyHours = (days: WeekDay[]) => {
  const map = new Map<number, { employeeId: number; name: string; hours: number }>();
  for (const day of days)
    for (const k of day.subShifts)
      for (const a of k.assignments) {
        const row = map.get(a.employeeId) ?? { employeeId: a.employeeId, name: a.employeeName, hours: 0 };
        row.hours += khungHours(k);
        map.set(a.employeeId, row);
      }
  return [...map.values()].sort((a, b) => b.hours - a.hours || a.name.localeCompare(b.name, "vi"));
};

export const formatHours = (h: number) =>
  `${Number.isInteger(h) ? h : h.toFixed(1).replace(".", ",")}h`;

/**
 * Active staff of a branch for a week: assigned to the branch and not
 * terminated before Monday (terminationDate is the last working day). A→Z.
 */
export const branchStaff = (employees: Employee[] | undefined, branchId: number, monday: string) =>
  (employees ?? [])
    .filter((e) => e.branches?.some((b) => b.id === branchId))
    .filter((e) => !e.terminationDate || dateKey(e.terminationDate) >= monday)
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "vi"));

/** The khung columns of a week: union of khung titles in the order of the first opened day. */
export const khungColumns = (days: WeekDay[]) => {
  const cols: { title: string; startTime: string; endTime: string }[] = [];
  for (const day of days)
    for (const k of day.subShifts)
      if (!cols.some((c) => c.title === k.title))
        cols.push({ title: k.title, startTime: k.startTime, endTime: k.endTime });
  return cols.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
};
