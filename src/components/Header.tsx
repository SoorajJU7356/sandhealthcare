import Link from "next/link";

export function Header({
  title,
  subtitle,
  backHref,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
}) {
  return (
    <header className="border-b border-teal-100 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-5">
        {backHref && (
          <Link
            href={backHref}
            className="rounded-lg px-3 py-1.5 text-sm text-teal-700 hover:bg-teal-50"
          >
            ← Back
          </Link>
        )}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-600">
            Sand Health Care
          </p>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>
    </header>
  );
}
