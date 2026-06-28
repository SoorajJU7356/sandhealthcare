import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/admin";
import Header from "@/components/Header";
import DoctorCard from "@/components/DoctorCard";
import { isClinicSlug } from "@/lib/clinics";
import type { Doctor } from "@/lib/types";

export default async function AdminClinicPage({
  params,
}: {
  params: Promise<{ clinic: string }>;
}) {
  const { clinic } = await params;
  if (!isClinicSlug(clinic)) notFound();

  const cookieStore = await cookies();
  const isAdmin =
    cookieStore.get("sandhealth_admin")?.value === "authenticated";

  if (!isAdmin) {
    return (
      <>
        <Header title="Admin portal" backHref="/admin" />
        <main className="mx-auto max-w-5xl px-6 py-12 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Please{" "}
            <Link href="/admin" className="font-medium text-amber-600">
              log in
            </Link>{" "}
            to manage availability.
          </p>
        </main>
      </>
    );
  }

  const supabase = createServiceClient();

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
        subtitle="Choose a doctor to manage their availability."
        backHref="/admin"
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
              href={`/admin/${clinic}/${doctor.id}`}
            />
          ))}
        </div>
      </main>
    </>
  );
}
