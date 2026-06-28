import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { PatientBookingCalendar } from "@/components/PatientBookingCalendar";
import { GoogleSignInButton, SignOutButton } from "@/components/AuthButtons";
import { createClient } from "@/lib/supabase/server";

const CLINIC_NAMES: Record<string, string> = {
  dental: "Dental",
  boobs: "Boobs",
};

export default async function PatientDoctorPage({
  params,
}: {
  params: Promise<{ clinic: string; doctorId: string }>;
}) {
  const { clinic: clinicSlug, doctorId } = await params;

  if (!CLINIC_NAMES[clinicSlug]) notFound();

  const supabase = await createClient();
  const { data: doctor } = await supabase
    .from("doctors")
    .select("*, clinics!inner(slug, name)")
    .eq("id", doctorId)
    .single();

  if (!doctor || doctor.clinics.slug !== clinicSlug) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen bg-gradient-to-b from-teal-50/50 to-white">
      <Header
        title={doctor.name}
        subtitle={`${doctor.clinics.name} · ${doctor.specialty ?? "Consultation"}`}
        backHref={`/patient/${clinicSlug}`}
      />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
          {user ? (
            <p className="text-sm text-slate-600">
              Signed in as {user.user_metadata?.full_name ?? user.email}
            </p>
          ) : (
            <p className="text-sm text-slate-600">
              Browse availability below — sign in to book.
            </p>
          )}
          <div>{user ? <SignOutButton /> : <GoogleSignInButton redirectTo={`/patient/${clinicSlug}/${doctorId}`} />}</div>
        </div>

        <PatientBookingCalendar
          doctorId={doctor.id}
          doctorName={doctor.name}
          user={user}
        />
      </div>
    </main>
  );
}
