import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const doctorId = searchParams.get("doctorId");
  const month = searchParams.get("month");

  if (!doctorId || !month) {
    return NextResponse.json({ error: "Missing doctorId or month" }, { status: 400 });
  }

  const [year, monthNum] = month.split("-").map(Number);
  const startDate = `${year}-${String(monthNum).padStart(2, "0")}-01`;
  const endDate =
    monthNum === 12
      ? `${year + 1}-01-01`
      : `${year}-${String(monthNum + 1).padStart(2, "0")}-01`;

  const supabase = await createClient();

  const { data: slots, error } = await supabase
    .from("availability_slots")
    .select("*")
    .eq("doctor_id", doctorId)
    .eq("is_available", true)
    .gte("date", startDate)
    .lt("date", endDate)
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
