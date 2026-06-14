import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/session";
import AppHeader from "@/components/AppHeader";
import DisclaimerNote from "@/components/DisclaimerNote";

// 管理者: 利用者⇔支援員の紐付け・アカウント管理（§3）。ケアデータは閲覧しない。
export default function AdminPage() {
  const profile = getSessionProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/");

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader profile={profile} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-6">
        <h1 className="text-lg font-bold text-slate-900">管理</h1>
        <p className="mt-1 text-sm text-slate-500">
          利用者と支援員の紐付け・アカウント管理を行います。ケアデータ（体調・記録）は
          閲覧しません。操作は audit_log に記録されます。
        </p>
        <p className="mt-4 text-xs text-slate-400">
          ※ 紐付け管理 UI は Phase 1b 以降で実装。
        </p>
      </main>
      <DisclaimerNote />
    </div>
  );
}
