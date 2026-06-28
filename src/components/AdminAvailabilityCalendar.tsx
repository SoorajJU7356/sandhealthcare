"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import Calendar from "@/components/Calendar";
import { DEFAULT_END_HOUR, DEFAULT_START_HOUR, formatTime } from "@/lib/time";
import type { AvailabilitySlot } from "@/lib/types";

interface AdminAvailabilityCalendarProps {
  doctorId: string;
}

const HOURS = Array.from(
  { length: DEFAULT_END_HOUR - DEFAULT_START_HOUR },
  (_, i) => DEFAULT_START_HOUR + i,
);

export default function AdminAvailabilityCalendar({
  doctorId,
}: AdminAvailabilityCalendarProps) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [startHour, setStartHour] = useState<number | null>(null);
  const [endHour, setEndHour] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  const loadSlots = useCallback(async () => {
    const month = format(currentMonth, "yyyy-MM");
    const res = await fetch(
      `/api/admin/slots?doctorId=${doctorId}&month=${month}`,
    );
    if (res.ok) {
      const data = await res.json();
      setSlots(data.slots);
    }
  }, [currentMonth, doctorId]);

  useEffect(() => {
    if (mounted) loadSlots();
  }, [mounted, loadSlots]);

  if (!mounted) return null;

  const enabledDates = Array.from(
    new Set(
      slots.filter((s) => s.is_available).map((s) => s.date),
    ),
  );

  const toggleDate = (date: Date) => {
    const key = format(date, "yyyy-MM-dd");
    setSelectedDates((prev) =>
      prev.includes(key) ? prev.filter((d) => d !== key) : [...prev, key],
    );
  };

  const handleHourClick = (hour: number) => {
    if (startHour === null || (startHour !== null && endHour !== null)) {
      setStartHour(hour);
      setEndHour(null);
      return;
    }
    if (hour <= startHour) {
      setStartHour(hour);
      return;
    }
    setEndHour(hour);
  };

  const hourIsSelected = (hour: number) => {
    if (startHour === null) return false;
    const end = endHour ?? startHour;
    return hour >= startHour && hour <= end;
  };

  const handleSave = async () => {
    if (startHour === null || selectedDates.length === 0) return;
    setSaving(true);
    setMessage(null);

    // endHour is inclusive in the UI; +1 makes it exclusive for the API.
    const apiEndHour = (endHour ?? startHour) + 1;

    const res = await fetch("/api/admin/slots", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        doctorId,
        dates: selectedDates,
        startHour,
        endHour: apiEndHour,
        enabled: true,
      }),
    });

    if (res.ok) {
      setMessage("Availability saved.");
      setSelectedDates([]);
      setStartHour(null);
      setEndHour(null);
      setStep(1);
      loadSlots();
    } else {
      setMessage("Could not save availability.");
    }
    setSaving(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2 text-sm">
        <StepBadge active={step === 1} done={step === 2} label="1. Pick dates" />
        <span className="text-slate-300">→</span>
        <StepBadge active={step === 2} done={false} label="2. Pick hours" />
      </div>

      {step === 1 && (
        <div className="grid gap-4 md:max-w-md">
          <Calendar
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            selectedDates={selectedDates}
            highlightedDates={enabledDates}
            onSelectDate={toggleDate}
          />
          <p className="text-xs text-slate-400">
            Dates with a teal ring already have availability. Selected dates are
            green.
          </p>
          <button
            type="button"
            disabled={selectedDates.length === 0}
            onClick={() => setStep(2)}
            className="w-fit rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
          >
            Next ({selectedDates.length} selected)
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Click a start hour, then an end hour. Slots are one hour each.
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {HOURS.map((hour) => {
              const time = `${String(hour).padStart(2, "0")}:00:00`;
              const selected = hourIsSelected(hour);
              return (
                <button
                  key={hour}
                  type="button"
                  onClick={() => handleHourClick(hour)}
                  className={`rounded-lg border px-2 py-2 text-sm font-medium transition ${
                    selected
                      ? "border-amber-600 bg-amber-600 text-white"
                      : "border-slate-300 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:text-slate-200"
                  }`}
                >
                  {formatTime(time)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Back
            </button>
            <button
              type="button"
              disabled={startHour === null || saving}
              onClick={handleSave}
              className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save Availability"}
            </button>
          </div>
        </div>
      )}

      {message && (
        <p className="text-sm font-medium text-amber-600">{message}</p>
      )}
    </div>
  );
}

function StepBadge({
  active,
  done,
  label,
}: {
  active: boolean;
  done: boolean;
  label: string;
}) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? "bg-amber-600 text-white"
          : done
            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
            : "bg-slate-100 text-slate-400 dark:bg-slate-800"
      }`}
    >
      {label}
    </span>
  );
}
