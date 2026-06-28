import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { GoogleSignInButton, SignOutButton } from "@/components/AuthButtons";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ login?: string; error?: string }>;
}) {
  const { login } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const name =
    (user?.user_metadata?.full_name as string | undefined) ?? user?.email;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-10 px-6 py-16">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
          Sand Health Care
        </span>
        <h1 className="mt-2 text-4xl font-bold text-slate-900 dark:text-slate-50">
          Book your next appointment
        </h1>
        <p className="mt-3 text-slate-500 dark:text-slate-400">
          Dental and Aesthetic care, scheduled in a few clicks.
        </p>
      </div>

      {login === "required" && (
        <div className="w-full rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          Please sign in to continue to the patient portal.
        </div>
      )}

      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {user ? (
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-600 text-sm font-semibold text-white">
                {name?.[0]?.toUpperCase() ?? "U"}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {name}
                </p>
                <p className="text-xs text-slate-400">{user.email}</p>
              </div>
            </div>
            <SignOutButton />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Sign in to book and manage your appointments.
            </p>
            <GoogleSignInButton redirectTo="/patient" />
          </div>
        )}
      </div>

      <div className="grid w-full gap-4 sm:grid-cols-2">
        {user ? (
          <Link
            href="/patient"
            className="group flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Patient Portal
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Browse clinics and book a time.
            </span>
            <span className="mt-2 text-sm font-medium text-teal-600">
              Enter →
            </span>
          </Link>
        ) : (
          <div className="flex cursor-not-allowed flex-col gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-slate-400 dark:border-slate-800 dark:bg-slate-900/50">
            <span className="text-lg font-semibold">Patient Portal</span>
            <span className="text-sm">Sign in above to enter.</span>
          </div>
        )}

        <Link
          href="/admin"
          className="group flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
        >
          <span className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Admin Portal
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            Manage doctor availability.
          </span>
          <span className="mt-2 text-sm font-medium text-amber-600">
            Enter →
          </span>
        </Link>
      </div>
    </main>
  );
}
