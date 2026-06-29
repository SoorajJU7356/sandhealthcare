"use client";

import { useCallback, useEffect, useState } from "react";
import { addMonths, format, parse, subMonths } from "date-fns";
import { formatTime } from "@/lib/time";
import type { AvailabilitySlot } from "@/lib/types";

interface PatientBookingCalendarProps {
  doctorId: string;
  doctorName: string;
}

interface DateGroup {
  date: string; // "yyyy-MM-dd"
  label: string; // "Monday, June 30"
  slots: AvailabilitySlot[];
}

export default function PatientBookingCalendar({
  doctorId,
  doctorName,
}: PatientBookingCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [bookedSlotIds, setBookedSlotIds] = useState<Set<string>>(new Set());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");

  const loadSlots = useCallback(async () => {
    setLoading(true);
    const month = format(currentMonth, "yyyy-MM");
    const res = await fetch(`/api/slots?doctorId=${doctorId}&month=${month}`);
    if (res.ok) {
      const data = await res.json();
      setSlots(data.slots);
      setBookedSlotIds(new Set<string>(data.bookedSlotIds));
    }
    setLoading(false);
  }, [currentMonth, doctorId]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  // Group open slots by date
  const openSlots = slots.filter((s) => !bookedSlotIds.has(s.id));
  const dateGroups: DateGroup[] = [];
  const dateMap = new Map<string, AvailabilitySlot[]>();

  for (const slot of openSlots) {
    const existing = dateMap.get(slot.date);
    if (existing) {
      existing.push(slot);
    } else {
      dateMap.set(slot.date, [slot]);
    }
  }

  for (const [date, dateSlots] of dateMap) {
    dateGroups.push({
      date,
      label: format(parse(date, "yyyy-MM-dd", new Date()), "EEEE, MMMM d"),
      slots: dateSlots.sort((a, b) => a.start_time.localeCompare(b.start_time)),
    });
  }

  dateGroups.sort((a, b) => a.date.localeCompare(b.date));

  const selectedGroup = dateGroups.find((g) => g.date === selectedDate) ?? null;

  const canBook = selectedSlotId && patientName.trim() && patientEmail.trim();

  const handleBook = async () => {
    if (!canBook) return;
    setBooking(true);
    setMessage(null);

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slotId: selectedSlotId,
        doctorId,
        patientName: patientName.trim(),
        patientEmail: patientEmail.trim(),
      }),
    });

    if (res.ok) {
      setBookedSlotIds((prev) => new Set([...prev, selectedSlotId]));
      setSelectedSlotId(null);
      setMessage("Appointment booked! 🎉");
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data.error ?? "Could not book this slot. Try another.");
      loadSlots();
    }
    setBooking(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Month navigation */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => {
            setCurrentMonth(subMonths(currentMonth, 1));
            setSelectedDate(null);
            setSelectedSlotId(null);
          }}
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          ← Prev
        </button>
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {format(currentMonth, "MMMM yyyy")}
        </span>
        <button
          type="button"
          onClick={() => {
            setCurrentMonth(addMonths(currentMonth, 1));
            setSelectedDate(null);
            setSelectedSlotId(null);
          }}
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          Next →
        </button>
      </div>

      {loading && (
        <p className="text-sm text-slate-400">Loading availability…</p>
      )}

      {/* Available dates list */}
      {!loading && dateGroups.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-900/50">
          <p className="text-sm text-slate-400">
            No available dates this month. Try the next month.
          </p>
        </div>
      )}

      {!loading && dateGroups.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dateGroups.map((group) => (
            <button
              key={group.date}
              type="button"
              onClick={() => {
                setSelectedDate(
                  selectedDate === group.date ? null : group.date,
                );
                setSelectedSlotId(null);
                setMessage(null);
              }}
              className={`flex flex-col rounded-xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                selectedDate === group.date
                  ? "border-teal-500 bg-teal-50 shadow-sm dark:border-teal-600 dark:bg-teal-950/30"
                  : "border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
              }`}
            >
              <span
                className={`text-sm font-semibold ${
                  selectedDate === group.date
                    ? "text-teal-700 dark:text-teal-300"
                    : "text-slate-900 dark:text-slate-100"
                }`}
              >
                {group.label}
              </span>
              <span className="mt-1 text-xs text-slate-400">
                {group.slots.length} time{group.slots.length !== 1 ? "s" : ""}{" "}
                available
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Time slots + booking form for selected date */}
      {selectedGroup && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {selectedGroup.label}
          </h3>
          <p className="mb-4 text-xs text-slate-400">with {doctorName}</p>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {selectedGroup.slots.map((slot) => (
              <button
                key={slot.id}
                type="button"
                onClick={() => setSelectedSlotId(slot.id)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                  selectedSlotId === slot.id
                    ? "border-teal-600 bg-teal-600 text-white"
                    : "border-slate-300 text-slate-700 hover:border-teal-400 dark:border-slate-700 dark:text-slate-200"
                }`}
              >
                {formatTime(slot.start_time)}
              </button>
            ))}
          </div>

          {selectedSlotId && (
            <div className="mt-4 flex flex-col gap-2">
              <input
                type="text"
                placeholder="Your name"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <input
                type="email"
                placeholder="Your email"
                value={patientEmail}
                onChange={(e) => setPatientEmail(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          )}

          <button
            type="button"
            disabled={!canBook || booking}
            onClick={handleBook}
            className="mt-5 w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-50"
          >
            {booking ? "Booking…" : "Book Appointment"}
          </button>

          {message && (
            <p className="mt-3 text-sm font-medium text-teal-600">{message}</p>
          )}
        </div>
      )}
    </div>
  );
}
