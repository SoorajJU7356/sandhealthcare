"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Calendar } from "@/components/Calendar";
import { GoogleSignInButton } from "@/components/AuthButtons";
import { formatTime } from "@/lib/time";
import type { AvailabilitySlot } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

export function PatientBookingCalendar({
  doctorId,
  doctorName,
  user,
}: {
  doctorId: string;
  doctorName: string;
  user: User | null;
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [mounted, setMounted] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [bookedSlotIds, setBookedSlotIds] = useState<Set<string>>(new Set());
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const monthKey = format(currentMonth, "yyyy-MM");

  useEffect(() => {
    async function loadSlots() {
      setLoading(true);
      const res = await fetch(
        `/api/slots?doctorId=${doctorId}&month=${monthKey}`
      );
      const data = await res.json();
      setSlots(data.slots ?? []);
      setBookedSlotIds(new Set(data.bookedSlotIds ?? []));
      setLoading(false);
    }
    loadSlots();
  }, [doctorId, monthKey]);

  const highlightedDates = useMemo(() => {
    const dates = new Set<string>();
    slots.forEach((s) => {
      if (s.is_available && !bookedSlotIds.has(s.id)) {
        dates.add(s.date);
      }
    });
    return Array.from(dates);
  }, [slots, bookedSlotIds]);

  const slotsForDate = useMemo(() => {
    if (!selectedDate) return [];
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    return slots.filter(
      (s) =>
        s.date === dateStr && s.is_available && !bookedSlotIds.has(s.id)
    );
  }, [slots, selectedDate, bookedSlotIds]);

  async function handleBook() {
    if (!selectedSlotId || !user) return;
    setBooking(true);
    setMessage(null);

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: selectedSlotId, doctorId }),
    });

    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error ?? "Booking failed");
    } else {
      setMessage("Appointment booked successfully!");
      setBookedSlotIds((prev) => new Set([...prev, selectedSlotId]));
      setSelectedSlotId(null);
    }
    setBooking(false);
  }

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <p className="text-slate-500">Loading calendar...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-slate-600">
        Select an available date and time with {doctorName}.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <Calendar
          currentMonth={currentMonth}
          onMonthChange={setCurrentMonth}
          selectedDate={selectedDate}
          onSelectDate={(d) => {
            setSelectedDate(d);
            setSelectedSlotId(null);
            setMessage(null);
          }}
          highlightedDates={highlightedDates}
          availableDatesOnly={true}
        />

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-semibold text-slate-900">
            {selectedDate
              ? format(selectedDate, "EEEE, MMMM d, yyyy")
              : "Pick a date"}
          </h3>

          {loading && <p className="text-sm text-slate-500">Loading slots...</p>}

          {!loading && selectedDate && slotsForDate.length === 0 && (
            <p className="text-sm text-slate-500">
              No available times on this date.
            </p>
          )}

          {!loading && slotsForDate.length > 0 && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slotsForDate.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={[
                    "rounded-xl border px-3 py-2 text-sm font-medium transition",
                    selectedSlotId === slot.id
                      ? "border-teal-600 bg-teal-600 text-white"
                      : "border-slate-200 text-slate-700 hover:border-teal-300",
                  ].join(" ")}
                >
                  {formatTime(slot.start_time)}
                </button>
              ))}
            </div>
          )}

          {selectedSlotId && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              {!user ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">
                    Sign in with Google to confirm your booking.
                  </p>
                  <GoogleSignInButton />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleBook}
                  disabled={booking}
                  className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  {booking ? "Booking..." : "Book Appointment"}
                </button>
              )}
            </div>
          )}

          {message && (
            <p
              className={`mt-4 text-sm ${message.includes("success") ? "text-green-600" : "text-red-600"}`}
            >
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
