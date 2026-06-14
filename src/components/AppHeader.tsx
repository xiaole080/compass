import { logout } from "@/lib/auth/actions";
import type { Profile } from "@/lib/types";

const ROLE_LABEL: Record<string, string> = {
  user: "利用者",
  staff: "支援員",
  admin: "管理者",
};

export default function AppHeader({ profile }: { profile: Profile }) {
  return (
    <header className="flex items-center justify-between bg-compass-navy px-6 py-3 text-white">
      <div>
        <span className="font-bold">Compass</span>
        <span className="ml-3 text-sm text-slate-200">
          {profile.displayName}（{ROLE_LABEL[profile.role]}）
        </span>
      </div>
      <form action={logout}>
        <button
          type="submit"
          className="rounded border border-white/30 px-3 py-1 text-sm hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          ログアウト
        </button>
      </form>
    </header>
  );
}
