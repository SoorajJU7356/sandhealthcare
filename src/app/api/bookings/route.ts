import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { slotId, doctorId } = await request.json();

  if (!slotId || !doctorId) {
    return NextResponse.json(
      { error: "slotId and doctorId are required" },
      { status: 400 },
    );
  }

  // Verify the slot exists and is available.
  const { data: slot } = await supabase
    .from("availability_slots")
    .select("id, is_available")
    .eq("id", slotId)
    .single();

  if (!slot || !slot.is_available) {
    return NextResponse.json(
      { error: "Slot is not available" },
      { status: 409 },
    );
  }

  // Guard against an existing booking on the same slot.
  const { data: existing } = await supabase
    .from("bookings")
    .select("id")
    .eq("slot_id", slotId)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { error: "Slot is already booked" },
      { status: 409 },
    );
  }

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      doctor_id: doctorId,
      slot_id: slotId,
      patient_id: user.id,
      patient_name: user.user_metadata?.full_name ?? null,
      patient_email: user.email ?? null,
      status: "confirmed",
    })
    .select()
    .single();

  if (error) {
    // Unique violation on slot_id -> someone booked it first.
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "Slot is already booked" },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ booking });
}
