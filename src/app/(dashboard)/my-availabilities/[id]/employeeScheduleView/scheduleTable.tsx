import { MasterShiftTemplate } from "@/features/masterShiftTemplate/types";
import { MasterShift } from "@/features/masterShift/types";
import { Availability } from "@/features/availability/types";
import { SubShiftLite } from "@/features/subShift/types";
import { Weekday, getTime, toDateOnlyString } from "@/lib/utils/dateTimeHelpers";
import { ShiftBlock } from "@/components/schedule/shift-block";
import { WeeklyPeriodGrid, WeeklyPeriodGridRow } from "@/components/schedule/weekly-period-grid";
import AvailabilityItem from "./availability-item";

interface ScheduleTableProps {
  employeeId: number;
  templates: MasterShiftTemplate[];
  masterShifts: MasterShift[];
  myAvailability: Availability[];
  weekDays: Weekday[];
  /** The week was refused with REGISTRATION_CLOSED - disable its actions. */
  locked: boolean;
  onRegistrationClosed: () => void;
}

// A khung is identified by its title and floating wall-clock times, so the
// same khung opened on different days (or from two templates) shares a row.
const khungTimes = (subShift: SubShiftLite) => ({
  start: getTime(new Date(subShift.startTime)),
  end: getTime(new Date(subShift.endTime)),
});
const khungKey = (subShift: SubShiftLite) => {
  const { start, end } = khungTimes(subShift);
  return `${subShift.title}|${start}|${end}`;
};

const byStartTime = (a: SubShiftLite, b: SubShiftLite) => {
  const ta = khungTimes(a);
  const tb = khungTimes(b);
  return (
    ta.start.localeCompare(tb.start) ||
    ta.end.localeCompare(tb.end) ||
    a.title.localeCompare(b.title)
  );
};

export default function ScheduleTable({
  employeeId,
  templates,
  masterShifts,
  myAvailability,
  weekDays,
  locked,
  onRegistrationClosed,
}: ScheduleTableProps) {
  // The day's master shift for each template, for the days of this week.
  const findMasterShift = (templateId: number, dayKey: string) =>
    masterShifts.find(
      (ms) => ms.masterShiftTemplateId === templateId && toDateOnlyString(new Date(ms.workDate)) === dayKey
    );

  // One grid row per distinct khung opened anywhere in the displayed week,
  // ordered by start time (issue #46: fixed hour bands put Tối 16:00 in Trưa).
  const weekSubShifts = weekDays.flatMap((day) => {
    const dayKey = toDateOnlyString(day.date);
    return templates.flatMap((template) => findMasterShift(template.id, dayKey)?.subShifts ?? []);
  });
  const rows: WeeklyPeriodGridRow[] = [];
  for (const subShift of weekSubShifts.sort(byStartTime)) {
    const id = khungKey(subShift);
    if (rows.some((row) => row.id === id)) continue;
    const { start, end } = khungTimes(subShift);
    rows.push({ id, label: subShift.title, sublabel: `${start} – ${end}` });
  }

  return (
    <WeeklyPeriodGrid
      weekDays={weekDays}
      // No day opened this week -> the default period bands, empty.
      rows={rows.length > 0 ? rows : undefined}
      dayBlocks={(day) => {
        const dayKey = toDateOnlyString(day.date);

        return templates.flatMap((template) => {
          const masterShift = findMasterShift(template.id, dayKey);
          if (!masterShift) return [];

          // A day opened from a template (backend P2a) carries every khung
          // of that template as a sub-shift - render all of them, in
          // start-time order so DOM order matches the rows.
          return [...(masterShift.subShifts ?? [])].sort(byStartTime).map((subShift) => {
            const existingAvailability = myAvailability.find((a) => a.subShiftId === subShift.id);
            const closed = masterShift.isClosed ? "day" : subShift.isClosed ? "khung" : null;

            return {
              key: `${template.id}-${dayKey}-${subShift.id}`,
              periods: [khungKey(subShift)],
              element: (
                <ShiftBlock title={subShift.title}>
                  <AvailabilityItem
                    employeeId={employeeId}
                    subShift={subShift}
                    availability={existingAvailability}
                    closed={closed}
                    locked={locked}
                    onRegistrationClosed={onRegistrationClosed}
                  />
                </ShiftBlock>
              ),
            };
          });
        });
      }}
    />
  );
}
