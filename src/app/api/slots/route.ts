import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { endOfMonth, format, startOfMonth } from "date-fns";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const doctorId = searchParams.get("doctorId");
  const month = searchParams.get("month"); // "yyyy-MM"

  if (!doctorId || !month) {
    return NextResponse.json(
      { error: "doctorId and month are required" },
      { status: 400 },
    );
  }

  const monthDate = new Date(`${month}-01T00:00:00`);
  const from = format(startOfMonth(monthDate), "yyyy-MM-dd");
  const to = format(endOfMonth(monthDate), "yyyy-MM-dd");

  const supabase = await createClient();

  const { data: slots, error } = await supabase
    .from("availability_slots")
    .select("*")
    .eq("doctor_id", doctorId)
    .eq("is_available", true)
    .gte("date", from)
    .lte("date", to)
    .order("date")
    .order("start_time");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const slotIds = (slots ?? []).map((s) => s.id);
  let bookedSlotIds: string[] = [];

  if (slotIds.length > 0) {
    const { data: bookings } = await supabase
      .from("bookings")
      .select("slot_id")
      .in("slot_id", slotIds);
    bookedSlotIds = (bookings ?? []).map((b) => b.slot_id);
  }

  return NextResponse.json({ slots: slots ?? [], bookedSlotIds });
}
