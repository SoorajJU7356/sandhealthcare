import Image from "next/image";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import PatientBookingCalendar from "@/components/PatientBookingCalendar";
import { isClinicSlug } from "@/lib/clinics";

export default async function PatientBookingPage({
  params,
}: {
  params: Promise<{ clinic: string; doctorId: string }>;
}) {
  const { clinic, doctorId } = await params;
  if (!isClinicSlug(clinic)) notFound();

  const supabase = await createClient();

  const { data: doctor } = await supabase
    .from("doctors")
    .select("*, clinics!inner(slug, name)")
    .eq("id", doctorId)
    .eq("clinics.slug", clinic)
    .single();

  if (!doctor) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <Header
        title={doctor.name}
        subtitle={doctor.specialty ?? undefined}
        backHref={`/patient/${clinic}`}
      />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
            {doctor.photo_url && (
              <Image
                src={doctor.photo_url}
                alt={doctor.name}
                fill
                sizes="96px"
                className="object-cover"
              />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-teal-600">
              {doctor.specialty}
            </p>
            {doctor.bio && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {doctor.bio}
              </p>
            )}
          </div>
        </div>

        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Select a date and time
        </h2>
        <PatientBookingCalendar
          doctorId={doctor.id}
          doctorName={doctor.name}
          user={user}
        />
      </main>
    </>
  );
}
