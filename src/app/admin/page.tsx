import { cookies } from "next/headers";
import { Header } from "@/components/Header";
import { AdminLoginForm, AdminLogoutButton } from "@/components/AdminLoginForm";
import { AdminDashboard } from "@/components/AdminDashboard";

export default async function AdminHomePage() {
  const cookieStore = await cookies();
  const isAdmin = cookieStore.get("sandhealth_admin")?.value === "authenticated";

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-amber-50/50 to-white">
        <Header title="Admin Portal" subtitle="Clinic management" backHref="/" />
        <div className="mx-auto max-w-md px-4 py-16">
          <AdminLoginForm />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-50/50 to-white">
      <Header
        title="Manage Clinics"
        subtitle="Select a clinic to manage doctor availability"
        backHref="/"
      />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex justify-end">
          <AdminLogoutButton />
        </div>
        <AdminDashboard />
      </div>
    </main>
  );
}
