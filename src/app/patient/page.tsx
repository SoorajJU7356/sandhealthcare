import { Header } from "@/components/Header";
import { ClinicCard } from "@/components/ClinicCard";
import { GoogleSignInButton, SignOutButton } from "@/components/AuthButtons";
import { createClient } from "@/lib/supabase/server";

export default async function PatientHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen bg-gradient-to-b from-teal-50/50 to-white">
      <Header
        title="Book a Consultation"
        subtitle="Choose a clinic to get started"
        backHref="/"
      />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-700">
                {(user.user_metadata?.full_name?.[0] ?? user.email?.[0] ?? "?").toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {user.user_metadata?.full_name ?? "Signed in"}
                </p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-600">
              Sign in with Google when you&apos;re ready to book.
            </p>
          )}
          <div>{user ? <SignOutButton /> : <GoogleSignInButton />}</div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <ClinicCard
            name="Dental"
            slug="dental"
            href="/patient/dental"
            description="General dentistry and orthodontic consultations."
          />
          <ClinicCard
            name="Boobs"
            slug="boobs"
            href="/patient/boobs"
            description="Breast health and surgical consultations."
          />
        </div>
      </div>
    </main>
  );
}
