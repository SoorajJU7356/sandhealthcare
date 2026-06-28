import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/admin";
import { slotEndTime } from "@/lib/time";

const ADMIN_COOKIE = "sandhealth_admin";

async function isAdmin() {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_COOKIE)?.value === "authenticated";
}

export async function GET(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("availability_slots")
    .select("*")
    .eq("doctor_id", doctorId)
    .gte("date", startDate)
    .lt("date", endDate)
    .order("date")
    .order("start_time");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ slots: data });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { doctorId, date, startTime, enabled } = body;

  if (!doctorId || !date || !startTime || typeof enabled !== "boolean") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const endTime = slotEndTime(startTime);

  if (enabled) {
    const { data, error } = await supabase
      .from("availability_slots")
      .upsert(
        {
          doctor_id: doctorId,
          date,
          start_time: startTime,
          end_time: endTime,
          is_available: true,
        },
        { onConflict: "doctor_id,date,start_time" }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ slot: data });
  }

  const { error } = await supabase
    .from("availability_slots")
    .update({ is_available: false })
    .eq("doctor_id", doctorId)
    .eq("date", date)
    .eq("start_time", startTime);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { doctorId, dates, startHour, endHour, enabled } = body;

  if (
    !doctorId ||
    !Array.isArray(dates) ||
    typeof startHour !== "number" ||
    typeof endHour !== "number" ||
    typeof enabled !== "boolean"
  ) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const supabase = createServiceClient();

  for (const date of dates) {
    for (let h = startHour; h < endHour; h++) {
      const startTime = `${String(h).padStart(2, "0")}:00:00`;
      const endTime = slotEndTime(startTime);

      if (enabled) {
        await supabase.from("availability_slots").upsert(
          {
            doctor_id: doctorId,
            date,
            start_time: startTime,
            end_time: endTime,
            is_available: true,
          },
          { onConflict: "doctor_id,date,start_time" }
        );
      } else {
        await supabase
          .from("availability_slots")
          .update({ is_available: false })
          .eq("doctor_id", doctorId)
          .eq("date", date)
          .eq("start_time", startTime);
      }
    }
  }

  return NextResponse.json({ success: true });
}
