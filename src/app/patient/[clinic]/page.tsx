import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { DoctorCard } from "@/components/DoctorCard";
import { createClient } from "@/lib/supabase/server";

const CLINIC_NAMES: Record<string, string> = {
  dental: "Dental",
  boobs: "Boobs",
};

export default async function PatientClinicPage({
  params,
}: {
  params: Promise<{ clinic: string }>;
}) {
  const { clinic: clinicSlug } = await params;

  if (!CLINIC_NAMES[clinicSlug]) notFound();

  const supabase = await createClient();
  const { data: clinic } = await supabase
    .from("clinics")
    .select("*")
    .eq("slug", clinicSlug)
    .single();

  if (!clinic) notFound();

  const { data: doctors } = await supabase
    .from("doctors")
    .select("*")
    .eq("clinic_id", clinic.id)
    .order("name");

  return (
    <main className="min-h-screen bg-gradient-to-b from-teal-50/50 to-white">
      <Header
        title={clinic.name}
        subtitle="Select a doctor"
        backHref="/patient"
      />
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8">
        {(doctors ?? []).map((doctor) => (
          <DoctorCard
            key={doctor.id}
            name={doctor.name}
            specialty={doctor.specialty}
            href={`/patient/${clinicSlug}/${doctor.id}`}
          />
        ))}
        {(!doctors || doctors.length === 0) && (
          <p className="text-center text-slate-500">No doctors found.</p>
        )}
      </div>
    </main>
  );
}
