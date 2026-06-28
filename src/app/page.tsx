import Link from "next/link";

export default function HomePage() {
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

      <div className="grid w-full gap-4 sm:grid-cols-2">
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
