import { getSessionProfile } from "@/lib/auth/session";
import { listPrivateNotes } from "@/lib/db/store";
import { addPrivateNoteAction } from "@/lib/actions";

// 本人専用メモ（リスク#5 / §5）。支援員・AI からは一切見えない領域。
export default function NotesPage() {
  const profile = getSessionProfile()!;
  const notes = listPrivateNotes(profile.id);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900">自分のメモ</h1>
        <p className="mt-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
          ここに書いたことは<strong>あなただけ</strong>が見られます。支援員にもAIにも共有されません。
        </p>
      </div>

      <form action={addPrivateNoteAction} className="space-y-2">
        <label htmlFor="body" className="sr-only">
          メモ
        </label>
        <textarea
          id="body"
          name="body"
          rows={3}
          required
          placeholder="思ったこと、もやもや、気づきなど自由に。"
          className="w-full rounded-md border border-slate-300 p-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-teal"
        />
        <button
          type="submit"
          className="rounded-md bg-compass-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
        >
          メモを保存
        </button>
      </form>

      <ul className="space-y-2">
        {notes.map((n) => (
          <li
            key={n.id}
            className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-700"
          >
            {n.body}
          </li>
        ))}
        {notes.length === 0 && (
          <li className="text-sm text-slate-400">まだメモはありません。</li>
        )}
      </ul>
    </div>
  );
}
