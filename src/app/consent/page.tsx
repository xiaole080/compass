import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/session";
import { submitConsent } from "@/lib/auth/actions";
import { CONSENT_SCOPES, SCOPE_META } from "@/lib/consent";
import { getConsents } from "@/lib/auth/mockConsentStore";
import { hasConsent } from "@/lib/authz";

// 同意フロー（リスク#1 / §5）。収集・保管・AI利用を分離して取得。
// 収集・保管に同意しないとアプリは利用できない。AI利用は任意。
export default function ConsentPage({
  searchParams,
}: {
  searchParams: { incomplete?: string };
}) {
  const profile = getSessionProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "user") redirect("/");

  const current = getConsents(profile.id);

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <h1 className="text-xl font-bold text-compass-navy">
        記録と利用についての同意
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        あなたの記録は要配慮個人情報です。何のために集め、どう保管し、AIにどう使うかを
        分けてお尋ねします。いつでも撤回できます。
      </p>

      {searchParams.incomplete && (
        <p
          className="mt-4 rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
          role="alert"
        >
          「情報の収集」と「情報の保管」に同意いただくと利用を開始できます（AI利用は任意です）。
        </p>
      )}

      <form action={submitConsent} className="mt-6 space-y-4">
        {CONSENT_SCOPES.map((scope) => {
          const meta = SCOPE_META[scope];
          const checked = hasConsent(current, profile.id, scope);
          return (
            <label
              key={scope}
              className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4"
            >
              <input
                type="checkbox"
                name={scope}
                defaultChecked={checked}
                className="mt-1 h-4 w-4 accent-compass-teal"
              />
              <span>
                <span className="block text-sm font-semibold text-slate-800">
                  {meta.title}
                  {meta.requiredToUse ? (
                    <span className="ml-2 text-xs text-red-600">必須</span>
                  ) : (
                    <span className="ml-2 text-xs text-slate-400">任意</span>
                  )}
                </span>
                <span className="mt-0.5 block text-sm text-slate-600">
                  {meta.description}
                </span>
              </span>
            </label>
          );
        })}

        <button
          type="submit"
          className="rounded-md bg-compass-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-navy"
        >
          同意して進む
        </button>
      </form>
    </main>
  );
}
