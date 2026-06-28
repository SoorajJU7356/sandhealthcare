"use client";

import { ClinicCard } from "@/components/ClinicCard";

export function AdminDashboard() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ClinicCard
        name="Dental"
        slug="dental"
        href="/admin/dental"
        description="Manage dental doctor schedules."
      />
      <ClinicCard
        name="Boobs"
        slug="boobs"
        href="/admin/boobs"
        description="Manage breast clinic doctor schedules."
      />
    </div>
  );
}
