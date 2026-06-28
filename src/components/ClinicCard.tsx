import Link from "next/link";

export function ClinicCard({
  name,
  slug,
  href,
  description,
}: {
  name: string;
  slug: string;
  href: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-2xl border border-teal-100 bg-white p-6 shadow-sm transition hover:border-teal-300 hover:shadow-md"
    >
      <div className="mb-3 inline-flex rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
        {slug}
      </div>
      <h2 className="text-xl font-semibold text-slate-900 group-hover:text-teal-800">
        {name}
      </h2>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </Link>
  );
}
