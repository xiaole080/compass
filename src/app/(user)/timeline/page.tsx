import { getSessionProfile } from "@/lib/auth/session";
import {
  listCheckIns,
  listGoalsForUser,
  listTasksForGoal,
  getTaskState,
} from "@/lib/db/store";
import { moodPoints, gentleTrend } from "@/lib/timeseries";
import { summarize } from "@/lib/progress";
import MoodSparkline from "@/components/MoodSparkline";

// 変化のふりかえり（Phase 2a）。成績ではなく「移り変わり」を主役に（リスク#4）。
export default function TimelinePage() {
  const profile = getSessionProfile()!;
  const points = moodPoints(listCheckIns(profile.id));
  const states = listGoalsForUser(profile.id)
    .flatMap((g) => listTasksForGoal(g.id))
    .map((t) => getTaskState(t.id));
  const progress = summarize(states);

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-bold text-slate-900">変化のふりかえり</h1>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-compass-teal">体調の移り変わり</h2>
        <p className="mt-1 text-sm text-slate-500">{gentleTrend(points)}</p>
        <div className="mt-3">
          <MoodSparkline points={points} />
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-compass-teal">取り組みの様子</h2>
        <div className="mt-3 flex gap-2 text-sm">
          <span className="rounded bg-emerald-50 px-3 py-1 text-emerald-700">
            できた {progress.done}
          </span>
          <span className="rounded bg-sky-50 px-3 py-1 text-sky-700">
            進行中 {progress.doing}
          </span>
          <span className="rounded bg-slate-50 px-3 py-1 text-slate-500">
            未着手 {progress.todo}
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          数で測るためではなく、変化に気づくための表示です。
        </p>
      </section>
    </div>
  );
}
