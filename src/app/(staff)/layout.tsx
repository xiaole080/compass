import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/session";
import AppHeader from "@/components/AppHeader";
import DisclaimerNote from "@/components/DisclaimerNote";

// Staff-app の境界。支援員ロールを保証（RLS でも担当のみに二重制限）。
export default function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = getSessionProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "staff") redirect("/");

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader profile={profile} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-6">
        {children}
      </main>
      <DisclaimerNote />
    </div>
  );
}
