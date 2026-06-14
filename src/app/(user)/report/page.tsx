import { getSessionProfile } from "@/lib/auth/session";
import {
  listGoalsForUser,
  listTasksForGoal,
  listDepartureReports,
} from "@/lib/db/store";
import { submitDepartureReport } from "@/lib/actions";

// 退所時報告（§5）。その日取り組めたこと・振り返り。共有可否は本人が選ぶ。
export default function ReportPage() {
  const profile = getSessionProfile()!;
  const tasks = listGoalsForUser(profile.id).flatMap((g) => listTasksForGoal(g.id));
  const past = listDepartureReports(profile.id).slice(-5).reverse();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold text-slate-900">退所報告</h1>
        <p className="mt-1 text-sm text-slate-500">
          今日できたこと・感じたことを残します。共有した分だけ支援員に見えます。
        </p>
      </div>

      <form
        action={submitDepartureReport}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
      >
        <fieldset>
          <legend className="text-sm font-semibold text-slate-700">
            今日取り組めたこと（任意・該当するものに）
          </legend>
          <div className="mt-2 space-y-1">
            {tasks.map((t) => (
              <label key={t.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="completed"
                  value={t.id}
                  className="accent-compass-teal"
                />
                {t.title}
              </label>
            ))}
            {tasks.length === 0 && (
              <p className="text-sm text-slate-400">タスクがまだありません。</p>
            )}
          </div>
        </fieldset>

        <label className="block text-sm">
          <span className="font-semibold text-slate-700">振り返り（任意）</span>
          <textarea
            name="reflection"
            rows={3}
            className="mt-1 block w-full rounded border border-slate-300 p-2"
            placeholder="うまくいったこと、難しかったこと、次に試したいこと。"
          />
        </label>

        <label className="flex items-center gap-2 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <input type="checkbox" name="sharedWithStaff" className="accent-compass-teal" />
          この報告を支援員に共有する（任意）
        </label>

        <button
          type="submit"
          className="rounded-md bg-compass-teal px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700"
        >
          報告する
        </button>
      </form>

      {past.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-500">これまでの報告</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {past.map((r) => (
              <li
                key={r.id}
                className="rounded border border-slate-100 bg-slate-50 px-3 py-1.5"
              >
                {r.date}・取り組み {r.completedTaskIds.length} 件
                {r.sharedWithStaff ? "・共有" : "・自分のみ"}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
