import Image from "next/image";
import Link from "next/link";

interface DoctorCardProps {
  name: string;
  specialty?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  href: string;
}

export default function DoctorCard({
  name,
  specialty,
  bio,
  photoUrl,
  href,
}: DoctorCardProps) {
  const initials = name
    .replace(/^Dr\.?\s+/i, "")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Link
      href={href}
      className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={name}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-lg font-semibold text-slate-400">
            {initials}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          {name}
        </h3>
        {specialty && (
          <p className="text-sm font-medium text-teal-600">{specialty}</p>
        )}
        {bio && (
          <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
            {bio}
          </p>
        )}
        <span className="mt-auto text-sm font-medium text-slate-400 transition group-hover:text-teal-600">
          Book with {name.split(" ")[0]} {name.split(" ")[1] ?? ""} →
        </span>
      </div>
    </Link>
  );
}
