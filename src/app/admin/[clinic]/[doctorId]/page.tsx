import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import { Header } from "@/components/Header";
import { AdminAvailabilityCalendar } from "@/components/AdminAvailabilityCalendar";
import { createClient } from "@/lib/supabase/server";

const CLINIC_NAMES: Record<string, string> = {
  dental: "Dental",
  boobs: "Boobs",
};

export default async function AdminDoctorPage({
  params,
}: {
  params: Promise<{ clinic: string; doctorId: string }>;
}) {
  const { clinic: clinicSlug, doctorId } = await params;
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
  const { data: doctor } = await supabase
    .from("doctors")
    .select("*, clinics!inner(slug, name)")
    .eq("id", doctorId)
    .single();

  if (!doctor || doctor.clinics.slug !== clinicSlug) notFound();

  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-50/50 to-white">
      <Header
        title={`Availability — ${doctor.name}`}
        subtitle={`${doctor.clinics.name} clinic`}
        backHref={`/admin/${clinicSlug}`}
      />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <AdminAvailabilityCalendar doctorId={doctor.id} />
      </div>
    </main>
  );
}
