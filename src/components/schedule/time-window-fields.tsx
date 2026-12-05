"use client";

import { useId } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getTime } from "@/lib/utils/dateTimeHelpers";

/** A saved window: both times as floating ISO strings, or `null` = cả khung. */
export type TimeWindow = { startTime: string; endTime: string } | null;

/**
 * What the picker is editing. `partial: false` = cả khung; `startTime/endTime`
 * are kept while switching so "Một phần" remembers the last choice.
 */
export interface WindowDraft {
  partial: boolean;
  startTime: string;
  endTime: string;
}

interface Khung {
  startTime: string;
  endTime: string;
}

const STEP_MS = 30 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const ms = (iso: string) => new Date(iso).getTime();
const sameInstant = (a: string, b: string) => ms(a) === ms(b);

/**
 * The khung's start, start+30′, … and its own end (also when the length is
 * not a multiple of 30′). Built from the khung's own datetime by adding
 * milliseconds, so every option keeps the khung's date and its `Z` floating
 * wall-clock time - `getTimeFromString` would use 1970-01-01 and the backend
 * would refuse it as outside the khung.
 */
const khungSlots = ({ startTime, endTime }: Khung) => {
  const start = ms(startTime);
  let end = ms(endTime);
  if (end <= start) end += DAY_MS; // khung crossing midnight
  const slots: string[] = [];
  for (let t = start; t < end; t += STEP_MS) slots.push(new Date(t).toISOString());
  slots.push(new Date(end).toISOString());
  return slots;
};

/** Draft for a stored window (`null` = cả khung, defaulting Một phần to the whole khung). */
export const draftFromWindow = (khung: Khung, window: TimeWindow): WindowDraft =>
  window
    ? { partial: true, startTime: window.startTime, endTime: window.endTime }
    : { partial: false, startTime: new Date(ms(khung.startTime)).toISOString(), endTime: khungSlots(khung).at(-1)! };

/** The window to save: `null` for cả khung, and for a partial window equal to the whole khung. */
export const windowFromDraft = (khung: Khung, draft: WindowDraft): TimeWindow => {
  if (!draft.partial) return null;
  const slots = khungSlots(khung);
  if (sameInstant(draft.startTime, slots[0]) && sameInstant(draft.endTime, slots.at(-1)!)) return null;
  return { startTime: draft.startTime, endTime: draft.endTime };
};

export const sameWindow = (a: TimeWindow, b: TimeWindow) =>
  a === null || b === null
    ? a === b
    : sameInstant(a.startTime, b.startTime) && sameInstant(a.endTime, b.endTime);

interface TimeWindowFieldsProps {
  khung: Khung;
  value: WindowDraft;
  onChange: (value: WindowDraft) => void;
  disabled?: boolean;
}

/**
 * Cả khung / Một phần + Vào / Ra in 30-minute steps inside the khung. Only
 * times inside the khung are offered, so a window can't be sent outside it.
 */
export function TimeWindowFields({ khung, value, onChange, disabled }: TimeWindowFieldsProps) {
  const id = useId();
  const slots = khungSlots(khung);
  const startOptions = slots.slice(0, -1);
  const endOptions = slots.filter((s) => ms(s) > ms(value.startTime));

  const setStart = (startTime: string) =>
    onChange({
      ...value,
      startTime,
      // Vào later than (or equal to) Ra pushes Ra to the next slot - never
      // past the khung end, even when its length isn't a multiple of 30′.
      endTime:
        ms(value.endTime) > ms(startTime) ? value.endTime : slots.find((s) => ms(s) > ms(startTime))!,
    });

  const radio = (partial: boolean, label: string) => (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="radio"
        name={`${id}-mode`}
        className="h-4 w-4 accent-primary"
        checked={value.partial === partial}
        disabled={disabled}
        onChange={() => onChange({ ...value, partial })}
      />
      {label}
    </label>
  );

  const timeSelect = (
    labelText: string,
    current: string,
    options: string[],
    onSelect: (iso: string) => void
  ) => {
    // Select values are matched by string; normalise the stored ISO to the option's form.
    const selected = options.find((o) => sameInstant(o, current)) ?? "";
    return (
      <div className="flex items-center gap-2">
        <Label htmlFor={`${id}-${labelText}`} className="text-sm font-normal">
          {labelText}
        </Label>
        <Select value={selected} onValueChange={onSelect} disabled={disabled}>
          <SelectTrigger id={`${id}-${labelText}`} className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o} value={o}>
                {getTime(new Date(o))}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div role="radiogroup" aria-label="Thời gian" className="flex flex-wrap gap-x-6 gap-y-2">
        {radio(false, "Cả khung")}
        {radio(true, "Một phần")}
      </div>
      {value.partial && (
        <div className="flex flex-wrap gap-x-4 gap-y-2 pl-6">
          {timeSelect("Vào", value.startTime, startOptions, setStart)}
          {timeSelect("Ra", value.endTime, endOptions, (endTime) => onChange({ ...value, endTime }))}
        </div>
      )}
    </div>
  );
}
