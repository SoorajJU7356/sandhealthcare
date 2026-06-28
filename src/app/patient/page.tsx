import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import ClinicCard from "@/components/ClinicCard";
import { SignOutButton } from "@/components/AuthButtons";

export default async function PatientHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const name =
    (user?.user_metadata?.full_name as string | undefined) ?? user?.email;

  return (
    <>
      <Header
        title="Choose a clinic"
        subtitle="Pick a clinic to see our doctors and available times."
        backHref="/"
      />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Signed in as{" "}
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {name}
            </span>
          </p>
          <SignOutButton />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <ClinicCard
            name="Dental"
            slug="dental"
            href="/patient/dental"
            description="Cleanings, fillings, orthodontics and more."
          />
          <ClinicCard
            name="Aesthetic"
            slug="aesthetic"
            href="/patient/aesthetic"
            description="Injectables, laser treatments and body contouring."
          />
        </div>
      </main>
    </>
  );
}
