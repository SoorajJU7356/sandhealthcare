"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Calendar } from "@/components/Calendar";
import {
  DEFAULT_END_HOUR,
  DEFAULT_START_HOUR,
  formatTime,
  hourlySlots,
} from "@/lib/time";
import type { AvailabilitySlot } from "@/lib/types";

const DISPLAY_END_HOUR = 22;

export function AdminAvailabilityCalendar({ doctorId }: { doctorId: string }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [mounted, setMounted] = useState(false);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [selectedStartHour, setSelectedStartHour] = useState<number | null>(null);
  const [selectedEndHour, setSelectedEndHour] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const monthKey = format(currentMonth, "yyyy-MM");

  async function loadSlots() {
    setLoading(true);
    const res = await fetch(
      `/api/admin/slots?doctorId=${doctorId}&month=${monthKey}`
    );
    if (res.ok) {
      const data = await res.json();
      setSlots(data.slots ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadSlots();
  }, [doctorId, monthKey]);

  const highlightedDates = useMemo(() => {
    const dates = new Set<string>();
    slots.filter((s) => s.is_available).forEach((s) => dates.add(s.date));
    return Array.from(dates);
  }, [slots]);

  function toggleDate(date: Date) {
    const dateStr = format(date, "yyyy-MM-dd");
    setSelectedDates((prev) =>
      prev.includes(dateStr)
        ? prev.filter((d) => d !== dateStr)
        : [...prev, dateStr]
    );
  }

  function handleHourClick(hour: number) {
    if (selectedStartHour === null) {
      setSelectedStartHour(hour);
      setSelectedEndHour(null);
    } else if (selectedEndHour === null) {
      const start = Math.min(selectedStartHour, hour);
      const end = Math.max(selectedStartHour, hour);
      setSelectedStartHour(start);
      setSelectedEndHour(end);
    } else {
      setSelectedStartHour(hour);
      setSelectedEndHour(null);
    }
  }

  function goBackToStep1() {
    setStep(1);
    setSelectedStartHour(null);
    setSelectedEndHour(null);
    setMessage(null);
  }

  async function saveAvailability() {
    if (selectedStartHour === null || selectedEndHour === null) return;
    setSaving(true);
    setMessage(null);

    const res = await fetch("/api/admin/slots", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        doctorId,
        dates: selectedDates,
        startHour: selectedStartHour,
        endHour: selectedEndHour + 1,
        enabled: true,
      }),
    });

    if (res.ok) {
      await loadSlots();
      setMessage(
        `Saved availability for ${selectedDates.length} day(s), ${formatTime(`${String(selectedStartHour).padStart(2, "0")}:00:00`)}–${formatTime(`${String(selectedEndHour).padStart(2, "0")}:00:00`)}`
      );
      setSelectedDates([]);
      setSelectedStartHour(null);
      setSelectedEndHour(null);
      setStep(1);
    } else {
      const data = await res.json();
      setMessage(data.error ?? "Failed to save");
    }
    setSaving(false);
  }

  const hourOptions = hourlySlots(DEFAULT_START_HOUR, DISPLAY_END_HOUR);

  const selectedHours = useMemo(() => {
    if (selectedStartHour === null) return [];
    if (selectedEndHour === null) return [selectedStartHour];
    const hours: number[] = [];
    for (let h = selectedStartHour; h <= selectedEndHour; h++) {
      hours.push(h);
    }
    return hours;
  }, [selectedStartHour, selectedEndHour]);

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <p className="text-slate-500">Loading calendar...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {step === 1 && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Select dates for availability
            </h2>
            {selectedDates.length > 0 && (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
              >
                Next ({selectedDates.length} selected)
              </button>
            )}
          </div>

          {loading && <p className="text-sm text-slate-500">Loading...</p>}

          <Calendar
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            selectedDates={selectedDates}
            onSelectDate={toggleDate}
            highlightedDates={highlightedDates}
          />
        </>
      )}

      {step === 2 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-1 font-semibold text-slate-900">
            Select time range
          </h3>
          <p className="mb-4 text-sm text-slate-500">
            Click a starting hour, then an ending hour. All hours in between
            will be selected.
            {selectedDates.length > 0 && (
              <span className="ml-1">
                Applied to {selectedDates.length} date(s):
                {selectedDates.map((d) => format(new Date(d + "T00:00:00"), "MMM d")).join(", ")}
              </span>
            )}
          </p>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {hourOptions.map((startTime) => {
              const hour = parseInt(startTime);
              const isSelected = selectedHours.includes(hour);
              return (
                <button
                  key={startTime}
                  type="button"
                  onClick={() => handleHourClick(hour)}
                  className={[
                    "rounded-xl border px-3 py-2.5 text-sm font-medium transition",
                    isSelected
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-200 text-slate-600 hover:border-teal-300",
                  ].join(" ")}
                >
                  {formatTime(startTime)}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={goBackToStep1}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back
            </button>
            <button
              type="button"
              disabled={saving || selectedStartHour === null || selectedEndHour === null}
              onClick={saveAvailability}
              className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Availability"}
            </button>
          </div>
        </div>
      )}

      {message && (
        <p
          className={`text-sm ${message.startsWith("Failed") ? "text-red-600" : "text-teal-700"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
