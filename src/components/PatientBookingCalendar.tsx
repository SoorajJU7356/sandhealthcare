"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import type { User } from "@supabase/supabase-js";
import Calendar from "@/components/Calendar";
import { formatTime } from "@/lib/time";
import type { AvailabilitySlot } from "@/lib/types";

interface PatientBookingCalendarProps {
  doctorId: string;
  doctorName: string;
  user: User | null;
}

export default function PatientBookingCalendar({
  doctorId,
  doctorName,
  user,
}: PatientBookingCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [bookedSlotIds, setBookedSlotIds] = useState<Set<string>>(new Set());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadSlots = useCallback(async () => {
    setLoading(true);
    const month = format(currentMonth, "yyyy-MM");
    const res = await fetch(
      `/api/slots?doctorId=${doctorId}&month=${month}`,
    );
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

  const openSlots = slots.filter((s) => !bookedSlotIds.has(s.id));
  const highlightedDates = Array.from(new Set(openSlots.map((s) => s.date)));

  const slotsForSelectedDate = selectedDate
    ? openSlots
        .filter((s) => s.date === format(selectedDate, "yyyy-MM-dd"))
        .sort((a, b) => a.start_time.localeCompare(b.start_time))
    : [];

  const handleBook = async () => {
    if (!selectedSlotId || !user) return;
    setBooking(true);
    setMessage(null);

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: selectedSlotId, doctorId }),
    });

    if (res.ok) {
      setBookedSlotIds((prev) => new Set([...prev, selectedSlotId]));
      setSelectedSlotId(null);
      setMessage("Appointment booked! 🎉");
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data.error ?? "Could not book this slot. Try another.");
      // Refresh in case the slot was taken.
      loadSlots();
    }
    setBooking(false);
  };

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <div>
        <Calendar
          currentMonth={currentMonth}
          onMonthChange={(d) => {
            setCurrentMonth(d);
            setSelectedDate(null);
            setSelectedSlotId(null);
          }}
          selectedDate={selectedDate}
          highlightedDates={highlightedDates}
          availableDatesOnly
          onSelectDate={(d) => {
            setSelectedDate(d);
            setSelectedSlotId(null);
            setMessage(null);
          }}
        />
        {loading && (
          <p className="mt-3 text-sm text-slate-400">Loading availability…</p>
        )}
        {!loading && highlightedDates.length === 0 && (
          <p className="mt-3 text-sm text-slate-400">
            No open slots this month. Try the next month.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        {!selectedDate ? (
          <p className="text-sm text-slate-400">
            Select a highlighted date to see available times.
          </p>
        ) : (
          <>
            <h3 className="mb-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {format(selectedDate, "EEEE, MMMM d")}
            </h3>
            <p className="mb-4 text-xs text-slate-400">with {doctorName}</p>

            <div className="grid grid-cols-2 gap-2">
              {slotsForSelectedDate.map((slot) => (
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

            {slotsForSelectedDate.length === 0 && (
              <p className="text-sm text-slate-400">
                No open times left on this date.
              </p>
            )}

            <button
              type="button"
              disabled={!selectedSlotId || booking || !user}
              onClick={handleBook}
              className="mt-5 w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-50"
            >
              {booking ? "Booking…" : "Book Appointment"}
            </button>

            {!user && (
              <p className="mt-2 text-xs text-amber-600">
                Sign in to book an appointment.
              </p>
            )}
            {message && (
              <p className="mt-3 text-sm font-medium text-teal-600">{message}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
