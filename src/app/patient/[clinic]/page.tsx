import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import DoctorCard from "@/components/DoctorCard";
import { isClinicSlug } from "@/lib/clinics";
import type { Doctor } from "@/lib/types";

export default async function PatientClinicPage({
  params,
}: {
  params: Promise<{ clinic: string }>;
}) {
  const { clinic } = await params;
  if (!isClinicSlug(clinic)) notFound();

  const supabase = await createClient();

  const { data: clinicRow } = await supabase
    .from("clinics")
    .select("id, name, description")
    .eq("slug", clinic)
    .single();

  if (!clinicRow) notFound();

  const { data: doctors } = await supabase
    .from("doctors")
    .select("*")
    .eq("clinic_id", clinicRow.id)
    .order("name");

  return (
    <>
      <Header
        title={`${clinicRow.name} clinic`}
        subtitle={clinicRow.description ?? "Choose a doctor to book with."}
        backHref="/patient"
      />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="grid gap-4 sm:grid-cols-2">
          {(doctors as Doctor[] | null)?.map((doctor) => (
            <DoctorCard
              key={doctor.id}
              name={doctor.name}
              specialty={doctor.specialty}
              bio={doctor.bio}
              photoUrl={doctor.photo_url}
              href={`/patient/${clinic}/${doctor.id}`}
            />
          ))}
        </div>
        {(!doctors || doctors.length === 0) && (
          <p className="text-sm text-slate-400">
            No doctors listed for this clinic yet.
          </p>
        )}
      </main>
    </>
  );
}
