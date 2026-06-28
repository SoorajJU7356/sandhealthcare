import { cookies } from "next/headers";
import Header from "@/components/Header";
import AdminDashboard from "@/components/AdminDashboard";
import { AdminLoginForm, AdminLogoutButton } from "@/components/AdminLoginForm";

export default async function AdminHomePage() {
  const cookieStore = await cookies();
  const isAdmin =
    cookieStore.get("sandhealth_admin")?.value === "authenticated";

  return (
    <>
      <Header
        title="Admin portal"
        subtitle="Manage doctor availability."
        backHref="/"
      />
      <main className="mx-auto max-w-5xl px-6 py-12">
        {isAdmin ? (
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Choose a clinic to manage.
              </p>
              <AdminLogoutButton />
            </div>
            <AdminDashboard />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Enter the admin password to continue.
            </p>
            <AdminLoginForm />
          </div>
        )}
      </main>
    </>
  );
}
