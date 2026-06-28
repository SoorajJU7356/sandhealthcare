"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isBefore,
  isSameDay,
  startOfDay,
  startOfMonth,
  subMonths,
} from "date-fns";

interface CalendarProps {
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  onSelectDate: (date: Date) => void;
  selectedDate?: Date | null;
  selectedDates?: string[];
  highlightedDates?: string[];
  availableDatesOnly?: boolean;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Calendar({
  currentMonth,
  onMonthChange,
  onSelectDate,
  selectedDate,
  selectedDates = [],
  highlightedDates = [],
  availableDatesOnly = false,
}: CalendarProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = monthStart.getDay();
  const today = startOfDay(new Date());

  const highlighted = new Set(highlightedDates);
  const multiSelected = new Set(selectedDates);

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onMonthChange(subMonths(currentMonth, 1))}
          className="rounded-lg px-3 py-1 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          ←
        </button>
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {format(currentMonth, "MMMM yyyy")}
        </span>
        <button
          type="button"
          onClick={() => onMonthChange(addMonths(currentMonth, 1))}
          className="rounded-lg px-3 py-1 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          →
        </button>
      </div>

      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-400">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: startPad }).map((_, i) => (
          <span key={`pad-${i}`} />
        ))}

        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const isPast = isBefore(day, today);
          const isHighlighted = highlighted.has(key);
          const isSingleSelected = selectedDate && isSameDay(day, selectedDate);
          const isMultiSelected = multiSelected.has(key);
          const disabled =
            isPast || (availableDatesOnly && !isHighlighted);

          let style =
            "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800";
          if (disabled) {
            style =
              "text-slate-300 cursor-not-allowed dark:text-slate-700";
          } else if (isSingleSelected) {
            style = "bg-teal-600 text-white hover:bg-teal-600";
          } else if (isMultiSelected) {
            style = "bg-emerald-600 text-white hover:bg-emerald-600";
          } else if (isHighlighted) {
            style =
              "ring-1 ring-inset ring-teal-400 text-teal-700 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-900/30";
          }

          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => onSelectDate(day)}
              className={`flex h-10 items-center justify-center rounded-lg text-sm font-medium transition ${style}`}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}
