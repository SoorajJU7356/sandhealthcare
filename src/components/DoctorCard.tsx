import Link from "next/link";

export function DoctorCard({
  name,
  specialty,
  href,
}: {
  name: string;
  specialty: string | null;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-300 hover:shadow-md"
    >
      <div>
        <h3 className="text-lg font-semibold text-slate-900">{name}</h3>
        {specialty && (
          <p className="mt-1 text-sm text-slate-500">{specialty}</p>
        )}
      </div>
      <span className="text-teal-600">→</span>
    </Link>
  );
}
