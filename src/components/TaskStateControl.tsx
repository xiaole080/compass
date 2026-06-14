import { updateTaskState } from "@/lib/actions";
import { STATE_LABEL } from "@/lib/progress";
import type { TaskState } from "@/lib/types";

const STATES: TaskState[] = ["todo", "doing", "done"];

// タスク状態の切り替え。サーバアクションで本人のみ更新（client JS 不要）。
export default function TaskStateControl({
  taskId,
  userId,
  current,
}: {
  taskId: string;
  userId: string;
  current: TaskState;
}) {
  return (
    <div className="flex gap-1" role="group" aria-label="状態の変更">
      {STATES.map((s) => {
        const active = s === current;
        return (
          <form key={s} action={updateTaskState.bind(null, taskId, userId, s)}>
            <button
              type="submit"
              aria-pressed={active}
              className={[
                "rounded px-2.5 py-1 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-teal",
                active
                  ? "bg-compass-teal font-semibold text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              ].join(" ")}
            >
              {STATE_LABEL[s]}
            </button>
          </form>
        );
      })}
    </div>
  );
}
