import { profiles } from "@/lib/db/dummy";
import { loginAs } from "@/lib/auth/actions";

const ROLE_LABEL: Record<string, string> = {
  user: "利用者",
  staff: "支援員",
  admin: "管理者",
};

// 開発用ログイン（モック）。実認証は Supabase Auth に差し替え（§2 重要）。
export default function LoginPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-xl font-bold text-compass-navy">Compass にログイン</h1>
      <p className="mt-2 text-sm text-slate-500">
        これは開発用のモックログインです（合成データ）。実環境では Supabase
        Auth による本人認証に置き換わります。
      </p>

      <div className="mt-6 space-y-2">
        {profiles.map((p) => (
          <form key={p.id} action={loginAs.bind(null, p.id)}>
            <button
              type="submit"
              className="w-full rounded-md border border-slate-200 bg-white px-4 py-3 text-left text-sm hover:border-compass-teal focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-teal"
            >
              <span className="font-semibold text-slate-800">
                {p.displayName}
              </span>
              <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                {ROLE_LABEL[p.role]}
              </span>
            </button>
          </form>
        ))}
      </div>
    </main>
  );
}
