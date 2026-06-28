import Link from "next/link";

export default function HomePage() {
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

        <div className="mt-12 grid w-full max-w-2xl gap-4 sm:grid-cols-2">
          <Link
            href="/patient"
            className="rounded-2xl bg-teal-600 px-8 py-6 text-lg font-semibold text-white shadow-lg shadow-teal-200 transition hover:bg-teal-700"
          >
            Patient Portal
            <span className="mt-2 block text-sm font-normal text-teal-100">
              Book a consultation
            </span>
          </Link>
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
