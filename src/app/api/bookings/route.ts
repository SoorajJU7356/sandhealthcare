import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const { slotId, doctorId } = await request.json();

  if (!slotId || !doctorId) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { data: slot, error: slotError } = await supabase
    .from("availability_slots")
    .select("*")
    .eq("id", slotId)
    .eq("is_available", true)
    .single();

  if (slotError || !slot) {
    return NextResponse.json({ error: "Slot not available" }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("bookings")
    .select("id")
    .eq("slot_id", slotId)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: "Slot already booked" }, { status: 400 });
  }

  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .insert({
      doctor_id: doctorId,
      slot_id: slotId,
      patient_id: user.id,
      patient_name: user.user_metadata?.full_name ?? user.email,
      patient_email: user.email,
      status: "confirmed",
    })
    .select()
    .single();

  if (bookingError) {
    return NextResponse.json({ error: bookingError.message }, { status: 500 });
  }

  return NextResponse.json({ booking });
}
