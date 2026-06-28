import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/admin";
import Header from "@/components/Header";
import AdminAvailabilityCalendar from "@/components/AdminAvailabilityCalendar";
import { isClinicSlug } from "@/lib/clinics";

export default async function AdminDoctorPage({
  params,
}: {
  params: Promise<{ clinic: string; doctorId: string }>;
}) {
  const { clinic, doctorId } = await params;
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

  const { data: doctor } = await supabase
    .from("doctors")
    .select("*, clinics!inner(slug, name)")
    .eq("id", doctorId)
    .eq("clinics.slug", clinic)
    .single();

  if (!doctor) notFound();

  return (
    <>
      <Header
        title={doctor.name}
        subtitle={`${doctor.specialty ?? ""} · Set available hours`}
        backHref={`/admin/${clinic}`}
      />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <AdminAvailabilityCalendar doctorId={doctor.id} />
      </main>
    </>
  );
}
