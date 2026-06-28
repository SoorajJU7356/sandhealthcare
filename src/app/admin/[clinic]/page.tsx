import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import { Header } from "@/components/Header";
import { DoctorCard } from "@/components/DoctorCard";
import { createClient } from "@/lib/supabase/server";

const CLINIC_NAMES: Record<string, string> = {
  dental: "Dental",
  boobs: "Boobs",
};

export default async function AdminClinicPage({
  params,
}: {
  params: Promise<{ clinic: string }>;
}) {
  const { clinic: clinicSlug } = await params;
  const cookieStore = await cookies();
  const isAdmin = cookieStore.get("sandhealth_admin")?.value === "authenticated";

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-amber-50/50 to-white">
        <Header title="Admin Portal" backHref="/admin" />
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <p className="mb-4 text-slate-600">Please sign in at the admin portal first.</p>
          <Link href="/admin" className="text-teal-600 hover:underline">
            Go to admin login
          </Link>
        </div>
      </main>
    );
  }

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
    <main className="min-h-screen bg-gradient-to-b from-amber-50/50 to-white">
      <Header
        title={`${clinic.name} — Doctors`}
        subtitle="Select a doctor to manage availability"
        backHref="/admin"
      />
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8">
        {(doctors ?? []).map((doctor) => (
          <DoctorCard
            key={doctor.id}
            name={doctor.name}
            specialty={doctor.specialty}
            href={`/admin/${clinicSlug}/${doctor.id}`}
          />
        ))}
      </div>
    </main>
  );
}
