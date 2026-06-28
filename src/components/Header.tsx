import Link from "next/link";

interface HeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
}

export default function Header({ title, subtitle, backHref }: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-5xl flex-col gap-1 px-6 py-5">
        <div className="flex items-center gap-3">
          {backHref && (
            <Link
              href={backHref}
              className="text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:hover:text-slate-100"
            >
              ← Back
            </Link>
          )}
          <span className="text-xs font-semibold uppercase tracking-widest text-teal-600">
            Sand Health Care
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        )}
      </div>
    </header>
  );
}
