import Link from "next/link";

interface ClinicCardProps {
  name: string;
  slug: string;
  href: string;
  description?: string | null;
  accent?: "teal" | "amber";
}

export default function ClinicCard({
  name,
  slug,
  href,
  description,
  accent = "teal",
}: ClinicCardProps) {
  const badge =
    accent === "amber"
      ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
      : "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300";

  return (
    <Link
      href={href}
      className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <span
        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${badge}`}
      >
        {slug}
      </span>
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
        {name}
      </h2>
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
      )}
      <span className="mt-auto text-sm font-medium text-teal-600 transition group-hover:translate-x-0.5">
        View doctors →
      </span>
    </Link>
  );
}
