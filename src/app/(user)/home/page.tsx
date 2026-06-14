import { getSessionProfile } from "@/lib/auth/session";
import { goals, tasks } from "@/lib/db/dummy";
import { getConsents } from "@/lib/auth/mockConsentStore";
import { hasConsent } from "@/lib/authz";

const CATEGORY_LABEL = {
  health: "体調管理",
  self_understanding: "自己理解",
  skill: "スキル",
} as const;

// User-app ホーム（土台）。完了率を成績のように見せず「進んだこと」を主役にする（リスク#4）。
// 目標→タスクの記録/更新の本実装は Phase 1b。
export default function HomePage() {
  const profile = getSessionProfile()!;
  const myGoals = goals.filter((g) => g.userId === profile.id);
  const aiConsented = hasConsent(getConsents(profile.id), profile.id, "ai_use");

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-lg font-bold text-slate-900">
          {profile.displayName} さんのホーム
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          できた日もできなかった日も大丈夫。今は「進んでいること」を一緒に見ていきましょう。
        </p>
      </section>

      {myGoals.map((goal) => {
        const goalTasks = tasks
          .filter((t) => t.goalId === goal.id)
          .sort((a, b) => a.order - b.order);
        return (
          <section
            key={goal.id}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <h2 className="text-base font-semibold text-compass-teal">
              目標：{goal.title}
            </h2>
            <ul className="mt-3 space-y-2">
              {goalTasks.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center gap-3 rounded-md border border-slate-100 bg-slate-50 px-3 py-2"
                >
                  <span className="rounded bg-teal-50 px-2 py-0.5 text-xs text-compass-teal">
                    {CATEGORY_LABEL[t.category]}
                  </span>
                  <span className="text-sm text-slate-700">{t.title}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-400">
              ※ タスクの記録・更新は Phase 1b で実装します。
            </p>
          </section>
        );
      })}

      <section className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
        AIによる観点提示の利用：
        <span className="font-semibold">
          {aiConsented ? "同意済み" : "未同意（任意・いつでも変更できます）"}
        </span>
      </section>
    </div>
  );
}
