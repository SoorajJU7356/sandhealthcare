import Header from "@/components/Header";
import ClinicCard from "@/components/ClinicCard";

export default function PatientHomePage() {
  return (
    <>
      <Header
        title="Choose a clinic"
        subtitle="Pick a clinic to see our doctors and available times."
        backHref="/"
      />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <ClinicCard
            name="Dental"
            slug="dental"
            href="/patient/dental"
            description="Cleanings, fillings, orthodontics and more."
          />
          <ClinicCard
            name="Aesthetic"
            slug="aesthetic"
            href="/patient/aesthetic"
            description="Injectables, laser treatments and body contouring."
          />
        </div>
      </main>
    </>
  );
}
