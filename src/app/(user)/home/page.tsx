import { getSessionProfile } from "@/lib/auth/session";
import {
  listGoalsForUser,
  listTasksForGoal,
  getTaskState,
} from "@/lib/db/store";
import { getConsents } from "@/lib/auth/mockConsentStore";
import { hasConsent } from "@/lib/authz";
import { summarize, encouragement } from "@/lib/progress";
import TaskStateControl from "@/components/TaskStateControl";

const CATEGORY_LABEL = {
  health: "体調管理",
  self_understanding: "自己理解",
  skill: "スキル",
} as const;

// User-app ホーム。タスクの状態を本人が更新。完了率を成績化せず「進んだこと」を主役に（リスク#4）。
export default function HomePage() {
  const profile = getSessionProfile()!;
  const myGoals = listGoalsForUser(profile.id);
  const aiConsented = hasConsent(getConsents(profile.id), profile.id, "ai_use");

  const allStates = myGoals
    .flatMap((g) => listTasksForGoal(g.id))
    .map((t) => getTaskState(t.id));
  const progress = summarize(allStates);

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-lg font-bold text-slate-900">
          {profile.displayName} さんのホーム
        </h1>
        <p className="mt-2 rounded-lg bg-teal-50 px-4 py-3 text-sm text-compass-teal">
          {encouragement(progress)}
        </p>
      </section>

      {myGoals.map((goal) => {
        const goalTasks = listTasksForGoal(goal.id);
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
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-100 bg-slate-50 px-3 py-2"
                >
                  <span className="flex items-center gap-2">
                    <span className="rounded bg-teal-50 px-2 py-0.5 text-xs text-compass-teal">
                      {CATEGORY_LABEL[t.category]}
                    </span>
                    <span className="text-sm text-slate-700">{t.title}</span>
                  </span>
                  <TaskStateControl
                    taskId={t.id}
                    userId={profile.id}
                    current={getTaskState(t.id)}
                  />
                </li>
              ))}
            </ul>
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
