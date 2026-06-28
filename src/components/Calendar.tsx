"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  subMonths,
} from "date-fns";

type CalendarProps = {
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  selectedDate?: Date | null;
  selectedDates?: string[];
  onSelectDate: (date: Date) => void;
  highlightedDates?: string[];
  availableDatesOnly?: boolean;
};

export function Calendar({
  currentMonth,
  onMonthChange,
  selectedDate = null,
  selectedDates = [],
  onSelectDate,
  highlightedDates = [],
  availableDatesOnly = false,
}: CalendarProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = monthStart.getDay();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onMonthChange(subMonths(currentMonth, 1))}
          className="rounded-lg px-3 py-1 text-sm text-slate-600 hover:bg-slate-100"
        >
          ←
        </button>
        <h3 className="font-semibold text-slate-900">
          {format(currentMonth, "MMMM yyyy")}
        </h3>
        <button
          type="button"
          onClick={() => onMonthChange(addMonths(currentMonth, 1))}
          className="rounded-lg px-3 py-1 text-sm text-slate-600 hover:bg-slate-100"
        >
          →
        </button>
      </div>

      <div className="mb-2 grid grid-cols-7 text-center text-xs font-medium text-slate-400">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: startPad }).map((_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const isHighlighted = highlightedDates.includes(dateStr);
          const isSingleSelected = selectedDate && isSameDay(day, selectedDate);
          const isMultiSelected = selectedDates.includes(dateStr);
          const isSelected = isSingleSelected || isMultiSelected;
          const inMonth = isSameMonth(day, currentMonth);
          const isSelectable = inMonth && (!availableDatesOnly || isHighlighted);

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate(day)}
              disabled={!isSelectable}
              className={[
                "relative aspect-square rounded-lg text-sm transition",
                inMonth ? "text-slate-800 hover:bg-teal-50" : "text-slate-300",
                isSingleSelected ? "bg-teal-600 font-semibold text-white hover:bg-teal-700" : "",
                isMultiSelected ? "bg-emerald-600 font-semibold text-white hover:bg-emerald-700" : "",
                isHighlighted && !isSelected ? "ring-2 ring-teal-200 ring-inset" : "",
                !isSelectable && inMonth ? "opacity-30 cursor-not-allowed hover:bg-transparent" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {format(day, "d")}
              {isHighlighted && !isSelected && (
                <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-teal-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
