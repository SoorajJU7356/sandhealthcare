export const CLINIC_SLUGS = ["dental", "aesthetic"] as const;

export type ClinicSlug = (typeof CLINIC_SLUGS)[number];

export function isClinicSlug(value: string): value is ClinicSlug {
  return (CLINIC_SLUGS as readonly string[]).includes(value);
}
