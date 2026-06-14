import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/session";
import { assignments, profileById } from "@/lib/db/dummy";
import { isStaffOf, canViewSharedRecord } from "@/lib/authz";
import { STATE_LABEL } from "@/lib/progress";
import {
  listGoalsForUser,
  listTasksForGoal,
  getTaskState,
  listCheckIns,
  listDepartureReports,
} from "@/lib/db/store";
import { createGoalAction, createTaskAction, generateInsightAction } from "@/lib/actions";
import { moodPoints } from "@/lib/timeseries";
import { aiInputAllowed } from "@/lib/authz";
import { getConsents } from "@/lib/auth/mockConsentStore";
import { listAiInsights } from "@/lib/db/store";
import MoodSparkline from "@/components/MoodSparkline";

const CATEGORY_LABEL = {
  health: "体調管理",
  self_understanding: "自己理解",
  skill: "スキル",
} as const;

// Staff-app 利用者詳細：目標・タスク設計（担当利用者のみ。RLS でも二重保証）。
export default function StaffUserDetail({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { ai?: string };
}) {
  const me = getSessionProfile()!;
  const target = profileById[params.id];
  if (!target || !isStaffOf(me.id, params.id, assignments)) notFound();

  const aiConsented = aiInputAllowed(getConsents(params.id), params.id);
  const insights = listAiInsights(params.id);

  const goals = listGoalsForUser(params.id);

  // 支援員には「共有された」記録のみ見せる（非共有・本人メモは不可視・リスク#3/#5）。
  const viewer = { id: me.id, role: me.role };
  const sharedCheckIns = listCheckIns(params.id).filter((c) =>
    canViewSharedRecord(viewer, c, assignments),
  );
  const sharedReports = listDepartureReports(params.id).filter((r) =>
    canViewSharedRecord(viewer, r, assignments),
  );

  return (
    <div className="space-y-6">
      <div>
        <Link href="/users" className="text-sm text-compass-teal underline">
          ← 担当利用者一覧
        </Link>
        <h1 className="mt-2 text-lg font-bold text-slate-900">
          {target.displayName} さんの支援設計
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          本人専用メモは表示されません。共有記録の時系列・AI観点は別タブ（Phase 1c/2）。
        </p>
      </div>

      {goals.map((goal) => {
        const tasks = listTasksForGoal(goal.id);
        return (
          <section
            key={goal.id}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <h2 className="text-base font-semibold text-compass-teal">
              目標：{goal.title}
            </h2>
            <ul className="mt-3 space-y-1">
              {tasks.map((t) => (
                <li key={t.id} className="flex items-center gap-2 text-sm">
                  <span className="rounded bg-teal-50 px-2 py-0.5 text-xs text-compass-teal">
                    {CATEGORY_LABEL[t.category]}
                  </span>
                  <span className="text-slate-700">{t.title}</span>
                  <span className="text-xs text-slate-400">
                    （本人の状態：{STATE_LABEL[getTaskState(t.id)]}）
                  </span>
                </li>
              ))}
            </ul>

            {/* タスク追加・分解 */}
            <form
              action={createTaskAction}
              className="mt-4 flex flex-wrap items-end gap-2 border-t border-slate-100 pt-3"
            >
              <input type="hidden" name="userId" value={params.id} />
              <input type="hidden" name="goalId" value={goal.id} />
              <label className="text-xs text-slate-500">
                カテゴリ
                <select
                  name="category"
                  className="mt-1 block rounded border border-slate-200 px-2 py-1 text-sm"
                >
                  <option value="health">体調管理</option>
                  <option value="self_understanding">自己理解</option>
                  <option value="skill">スキル</option>
                </select>
              </label>
              <label className="flex-1 text-xs text-slate-500">
                タスク
                <input
                  name="title"
                  required
                  placeholder="例：週1で振り返りを書く"
                  className="mt-1 block w-full rounded border border-slate-200 px-2 py-1 text-sm"
                />
              </label>
              <button
                type="submit"
                className="rounded bg-compass-teal px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-700"
              >
                追加
              </button>
            </form>
          </section>
        );
      })}

      {/* 共有された記録（非共有・本人メモは現れない） */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-compass-teal">
          共有された記録
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          本人が「共有する」とした記録のみ表示しています。
        </p>
        {sharedCheckIns.length > 0 && (
          <div className="mt-3">
            <MoodSparkline points={moodPoints(sharedCheckIns)} />
          </div>
        )}
        <ul className="mt-3 space-y-1 text-sm text-slate-700">
          {sharedCheckIns.map((c) => (
            <li key={c.id}>
              {c.date}・{c.type === "arrival" ? "出席" : "退所"}・調子 {c.moodScore}
              /5{c.conditionNote ? `・${c.conditionNote}` : ""}
            </li>
          ))}
          {sharedReports.map((r) => (
            <li key={r.id}>
              {r.date}・退所報告（取り組み {r.completedTaskIds.length} 件）
            </li>
          ))}
          {sharedCheckIns.length === 0 && sharedReports.length === 0 && (
            <li className="text-slate-400">共有された記録はまだありません。</li>
          )}
        </ul>
      </section>

      {/* AI観点パネル（§6）: 観点＋根拠参照＋固定免責。同意が無ければ使わない */}
      <section className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5">
        <h2 className="text-base font-semibold text-indigo-900">
          AIの観点（対話のヒント）
        </h2>
        {!aiConsented ? (
          <p className="mt-2 rounded border border-slate-200 bg-white p-3 text-sm text-slate-600">
            本人が「AIによる観点提示」に同意していないため、利用できません。
            AIは本人の同意した共有データのみを対象にします。
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm text-slate-600">
              共有された記録から「気づきの観点」を提示します（結論や支援方針ではありません）。
            </p>
            {searchParams.ai === "no-consent" && (
              <p className="mt-2 text-sm text-red-700" role="alert">
                本人の同意が確認できませんでした。
              </p>
            )}
            <form action={generateInsightAction} className="mt-3">
              <input type="hidden" name="userId" value={params.id} />
              <button
                type="submit"
                className="rounded-md bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                観点を生成する
              </button>
            </form>

            <ul className="mt-4 space-y-3">
              {insights.map((ins) => (
                <li
                  key={ins.id}
                  className="rounded-lg border border-indigo-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-medium text-indigo-900">
                      AIの観点・要確認
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {ins.model}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">
                    {ins.summary}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    根拠データ参照：{ins.sourceRefs.join(", ") || "—"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-indigo-800">
                    {ins.disclaimer}
                  </p>
                </li>
              ))}
              {insights.length === 0 && (
                <li className="text-sm text-slate-400">
                  まだ観点はありません。「観点を生成する」を押してください。
                </li>
              )}
            </ul>
          </>
        )}
      </section>

      {/* 目標の新規作成 */}
      <form
        action={createGoalAction}
        className="flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-slate-300 bg-white p-4"
      >
        <input type="hidden" name="userId" value={params.id} />
        <label className="flex-1 text-xs text-slate-500">
          新しい目標
          <input
            name="title"
            required
            placeholder="例：PC事務職への就職"
            className="mt-1 block w-full rounded border border-slate-200 px-2 py-1 text-sm"
          />
        </label>
        <button
          type="submit"
          className="rounded border border-compass-teal px-3 py-1.5 text-sm font-semibold text-compass-teal hover:bg-teal-50"
        >
          目標を追加
        </button>
      </form>
    </div>
  );
}
