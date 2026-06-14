import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/session";
import { getConsents } from "@/lib/auth/mockConsentStore";
import { canUseApp } from "@/lib/consent";
import AppHeader from "@/components/AppHeader";
import UserNav from "@/components/UserNav";
import DisclaimerNote from "@/components/DisclaimerNote";

// User-app の境界。利用者ロール＋必須同意を二重に保証（フロントの出し分けだけに頼らない）。
export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = getSessionProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "user") redirect("/");
  if (!canUseApp(getConsents(profile.id), profile.id)) redirect("/consent");

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader profile={profile} />
      <UserNav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-6">
        {children}
      </main>
      <DisclaimerNote />
    </div>
  );
}
