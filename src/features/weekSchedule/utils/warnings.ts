import { getTime } from "@/lib/utils/dateTimeHelpers";
import { ScheduleWarning } from "../types";

/** Lookups for the roster grid's markers (design D2). Built once per fetch. */
export interface WarningIndex {
  /** Every warning that names a khung: cell border + tooltip. */
  byKhung: Map<number, ScheduleWarning[]>;
  /** Khung with an UNDER_HEADCOUNT warning: the only reason the counter turns red. */
  underHeadcount: Set<number>;
  /** Warnings naming both a khung and an employee, keyed `subShiftId:employeeId`. */
  byChip: Map<string, ScheduleWarning[]>;
  /** MAX_KHUNG_PER_DAY, keyed `date:employeeId`: marks all of that person's chips that day. */
  maxKhung: Map<string, ScheduleWarning[]>;
  /** UNDER_COVERAGE (branch-wide, no khung), by date. */
  coverageByDate: Map<string, ScheduleWarning[]>;
}

const push = <K>(map: Map<K, ScheduleWarning[]>, key: K, w: ScheduleWarning) => {
  const list = map.get(key);
  if (list) list.push(w);
  else map.set(key, [w]);
};

export const chipKey = (subShiftId: number, employeeId: number) => `${subShiftId}:${employeeId}`;
export const dayEmployeeKey = (date: string, employeeId: number) => `${date}:${employeeId}`;

export function indexWarnings(warnings: ScheduleWarning[]): WarningIndex {
  const index: WarningIndex = {
    byKhung: new Map(),
    underHeadcount: new Set(),
    byChip: new Map(),
    maxKhung: new Map(),
    coverageByDate: new Map(),
  };
  for (const w of warnings) {
    if (w.subShiftId != null) {
      push(index.byKhung, w.subShiftId, w);
      if (w.code === "UNDER_HEADCOUNT") index.underHeadcount.add(w.subShiftId);
      if (w.employeeId != null) push(index.byChip, chipKey(w.subShiftId, w.employeeId), w);
    }
    if (w.code === "MAX_KHUNG_PER_DAY" && w.employeeId != null) {
      push(index.maxKhung, dayEmployeeKey(w.date, w.employeeId), w);
    }
    if (w.code === "UNDER_COVERAGE") push(index.coverageByDate, w.date, w);
  }
  return index;
}

/** Warnings grouped by date, in the API's order (date, then khung start). */
export function groupByDate(warnings: ScheduleWarning[]): [string, ScheduleWarning[]][] {
  const groups = new Map<string, ScheduleWarning[]>();
  for (const w of warnings) push(groups, w.date, w);
  return [...groups.entries()];
}

/** `HH:mm–HH:mm` of a time-range warning (floating; `to` exclusive, shown as is). */
export const warningRange = (w: ScheduleWarning) =>
  w.from && w.to ? `${getTime(new Date(w.from))}–${getTime(new Date(w.to))}` : "";

/** DOM ids the panel scrolls to. */
export const khungAnchorId = (subShiftId: number) => `khung-${subShiftId}`;
export const dayAnchorId = (date: string) => `day-${date}`;

const FLASH = ["ring-2", "ring-destructive"];
let flash: { el: HTMLElement; timer: number } | null = null;

/**
 * Scrolls the grid to a warning's khung (or its day row) and flashes it for
 * 1.5 s. One flash at a time: a new jump clears the previous one, so quick
 * taps never cut a highlight short. (A transient class on a React node: a
 * re-render that changes its className may drop it early, which is fine.)
 */
export function jumpToWarning(w: ScheduleWarning) {
  const el =
    (w.subShiftId != null && document.getElementById(khungAnchorId(w.subShiftId))) ||
    document.getElementById(dayAnchorId(w.date));
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  if (flash) {
    window.clearTimeout(flash.timer);
    flash.el.classList.remove(...FLASH);
  }
  el.classList.add(...FLASH);
  const timer = window.setTimeout(() => {
    el.classList.remove(...FLASH);
    if (flash?.el === el) flash = null;
  }, 1500);
  flash = { el, timer };
}
