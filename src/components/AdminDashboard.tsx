import ClinicCard from "@/components/ClinicCard";

export default function AdminDashboard() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ClinicCard
        name="Dental"
        slug="dental"
        href="/admin/dental"
        description="Manage availability for dental doctors."
        accent="amber"
      />
      <ClinicCard
        name="Aesthetic"
        slug="aesthetic"
        href="/admin/aesthetic"
        description="Manage availability for aesthetic doctors."
        accent="amber"
      />
    </div>
  );
}
