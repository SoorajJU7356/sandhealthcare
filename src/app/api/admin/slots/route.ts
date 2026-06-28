import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/admin";
import { slotEndTime } from "@/lib/time";
import { endOfMonth, format, startOfMonth } from "date-fns";

async function isAdmin() {
  const cookieStore = await cookies();
  return cookieStore.get("sandhealth_admin")?.value === "authenticated";
}

export async function GET(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const doctorId = searchParams.get("doctorId");
  const month = searchParams.get("month");

  if (!doctorId || !month) {
    return NextResponse.json(
      { error: "doctorId and month are required" },
      { status: 400 },
    );
  }

  const monthDate = new Date(`${month}-01T00:00:00`);
  const from = format(startOfMonth(monthDate), "yyyy-MM-dd");
  const to = format(endOfMonth(monthDate), "yyyy-MM-dd");

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("availability_slots")
    .select("*")
    .eq("doctor_id", doctorId)
    .gte("date", from)
    .lte("date", to)
    .order("date")
    .order("start_time");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ slots: data ?? [] });
}

// Toggle a single slot.
export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { doctorId, date, startTime, enabled } = await request.json();

  if (!doctorId || !date || !startTime) {
    return NextResponse.json(
      { error: "doctorId, date and startTime are required" },
      { status: 400 },
    );
  }

  const supabase = createServiceClient();

  if (enabled) {
    const { error } = await supabase.from("availability_slots").upsert(
      {
        doctor_id: doctorId,
        date,
        start_time: startTime,
        end_time: slotEndTime(startTime),
        is_available: true,
      },
      { onConflict: "doctor_id,date,start_time" },
    );
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } else {
    const { error } = await supabase
      .from("availability_slots")
      .update({ is_available: false })
      .eq("doctor_id", doctorId)
      .eq("date", date)
      .eq("start_time", startTime);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}

// Bulk toggle: a set of dates across a range of hours.
export async function PUT(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { doctorId, dates, startHour, endHour, enabled } =
    await request.json();

  if (
    !doctorId ||
    !Array.isArray(dates) ||
    dates.length === 0 ||
    typeof startHour !== "number" ||
    typeof endHour !== "number"
  ) {
    return NextResponse.json(
      { error: "doctorId, dates[], startHour and endHour are required" },
      { status: 400 },
    );
  }

  const supabase = createServiceClient();

  const rows: {
    doctor_id: string;
    date: string;
    start_time: string;
    end_time: string;
    is_available: boolean;
  }[] = [];

  for (const date of dates) {
    for (let hour = startHour; hour < endHour; hour++) {
      const startTime = `${String(hour).padStart(2, "0")}:00:00`;
      rows.push({
        doctor_id: doctorId,
        date,
        start_time: startTime,
        end_time: slotEndTime(startTime),
        is_available: enabled !== false,
      });
    }
  }

  const { error } = await supabase
    .from("availability_slots")
    .upsert(rows, { onConflict: "doctor_id,date,start_time" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, count: rows.length });
}
