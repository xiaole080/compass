import { skills, users, jobs } from "./data";

// Phase 0 の土台確認用プレースホルダ。
// 利用者選択(S1)・適職カード(S2)は Phase 2 で実装する（SPEC §8 / §10）。
export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-compass-navy px-6 py-4 text-white">
        <h1 className="text-lg font-bold">Compass（仮称）</h1>
        <p className="text-sm text-slate-200">
          就労移行支援向け 適職マッチング支援ツール — 合成データによる MVP
        </p>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-base font-semibold text-compass-teal">
            Phase 0: 土台ができました
          </h2>
          <p className="text-sm text-slate-600">
            合成データを読み込み、型・ビルド・テストの基盤が動作しています。
            画面（利用者選択 → 適職候補）は以降のフェーズで実装します。
          </p>
          <ul className="mt-4 space-y-1 text-sm text-slate-700">
            <li>合成スキル: {skills.length} 件</li>
            <li>合成利用者: {users.length} 名（仮名）</li>
            <li>合成職務: {jobs.length} 件</li>
          </ul>
        </section>
      </main>

      {/* CLAUDE.md §2-1 / SPEC §8: 全画面に常設する免責表示 */}
      <footer
        className="sticky bottom-0 border-t border-amber-200 bg-amber-50 px-6 py-3 text-center text-sm text-amber-900"
        role="note"
      >
        AIは候補と理由の提示のみ。最終判断は支援員と本人。
      </footer>
    </div>
  );
}
