import { getSessionProfile } from "@/lib/auth/session";
import { listCheckIns } from "@/lib/db/store";
import { submitCheckIn } from "@/lib/actions";

const MOODS = [
  { v: 5, label: "とても良い" },
  { v: 4, label: "良い" },
  { v: 3, label: "ふつう" },
  { v: 2, label: "あまり良くない" },
  { v: 1, label: "良くない" },
];

// 出席/退所セルフチェック（§5）。共有可否は本人が選ぶ。何が共有されるかを明示（透明性）。
export default function CheckinPage() {
  const profile = getSessionProfile()!;
  const recent = listCheckIns(profile.id).slice(-5).reverse();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold text-slate-900">セルフチェック</h1>
        <p className="mt-1 text-sm text-slate-500">
          今の調子を記録します。<strong>「支援員に共有する」</strong>にチェックした分だけが支援員に見えます。
        </p>
      </div>

      <form
        action={submitCheckIn}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
      >
        <fieldset>
          <legend className="text-sm font-semibold text-slate-700">タイミング</legend>
          <div className="mt-1 flex gap-4 text-sm">
            <label className="flex items-center gap-1">
              <input type="radio" name="type" value="arrival" defaultChecked /> 出席時
            </label>
            <label className="flex items-center gap-1">
              <input type="radio" name="type" value="departure" /> 退所時
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-slate-700">今の調子</legend>
          <div className="mt-1 space-y-1">
            {MOODS.map((m) => (
              <label key={m.v} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="moodScore"
                  value={m.v}
                  defaultChecked={m.v === 3}
                />
                {m.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block text-sm">
          <span className="font-semibold text-slate-700">一言（任意）</span>
          <input
            name="conditionNote"
            className="mt-1 block w-full rounded border border-slate-300 px-2 py-1"
            placeholder="例：少し眠い／集中できそう"
          />
        </label>

        <label className="flex items-center gap-2 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <input type="checkbox" name="sharedWithStaff" className="accent-compass-teal" />
          この記録を支援員に共有する（任意）
        </label>

        <button
          type="submit"
          className="rounded-md bg-compass-teal px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700"
        >
          記録する
        </button>
      </form>

      <section>
        <h2 className="text-sm font-semibold text-slate-500">最近の記録</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {recent.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between rounded border border-slate-100 bg-slate-50 px-3 py-1.5"
            >
              <span>
                {c.date}・{c.type === "arrival" ? "出席" : "退所"}・調子 {c.moodScore}/5
                {c.conditionNote ? `・${c.conditionNote}` : ""}
              </span>
              <span
                className={
                  c.sharedWithStaff ? "text-xs text-compass-teal" : "text-xs text-slate-400"
                }
              >
                {c.sharedWithStaff ? "共有" : "自分のみ"}
              </span>
            </li>
          ))}
          {recent.length === 0 && (
            <li className="text-slate-400">まだ記録はありません。</li>
          )}
        </ul>
      </section>
    </div>
  );
}
