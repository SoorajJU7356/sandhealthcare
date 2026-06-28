import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { GoogleSignInButton, SignOutButton } from "@/components/AuthButtons";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ login?: string }>;
}) {
  const params = await searchParams;
  const loginRequired = params.login === "required";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50">
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-teal-600">
          Welcome to
        </p>
        <h1 className="text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl">
          Sand Health Care
        </h1>
        <p className="mt-4 max-w-xl text-lg text-slate-600">
          Book consultations with trusted doctors or manage clinic availability.
        </p>

        {/* Auth section */}
        <div className="mt-8 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          {user ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-700">
                  {(
                    user.user_metadata?.full_name?.[0] ??
                    user.email?.[0] ??
                    "?"
                  ).toUpperCase()}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-slate-900">
                    {user.user_metadata?.full_name ?? "Signed in"}
                  </p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
              </div>
              <SignOutButton />
            </div>
          ) : (
            <div className="space-y-3">
              {loginRequired && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
                  Please sign in to access the Patient Portal.
                </p>
              )}
              <p className="text-sm text-slate-600">
                Sign in with Google to book appointments.
              </p>
              <GoogleSignInButton redirectTo="/patient" />
            </div>
          )}
        </div>

        <div className="mt-10 grid w-full max-w-2xl gap-4 sm:grid-cols-2">
          {user ? (
            <Link
              href="/patient"
              className="rounded-2xl bg-teal-600 px-8 py-6 text-lg font-semibold text-white shadow-lg shadow-teal-200 transition hover:bg-teal-700"
            >
              Patient Portal
              <span className="mt-2 block text-sm font-normal text-teal-100">
                Book a consultation
              </span>
            </Link>
          ) : (
            <div className="rounded-2xl bg-slate-200 px-8 py-6 text-lg font-semibold text-slate-400 cursor-not-allowed">
              Patient Portal
              <span className="mt-2 block text-sm font-normal text-slate-400">
                Sign in above to continue
              </span>
            </div>
          )}
          <Link
            href="/admin"
            className="rounded-2xl border border-slate-200 bg-white px-8 py-6 text-lg font-semibold text-slate-900 shadow-sm transition hover:border-teal-300 hover:shadow-md"
          >
            Admin Portal
            <span className="mt-2 block text-sm font-normal text-slate-500">
              Manage doctor availability
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}
