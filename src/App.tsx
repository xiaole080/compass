import { useState } from "react";
import { skillById, users, jobs, jobById } from "./data";
import { mockLlmClient } from "./llm";
import UserList from "./components/UserList";
import MatchResults from "./components/MatchResults";
import DisclaimerBanner from "./components/DisclaimerBanner";

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedUser = selectedId ? users.find((u) => u.id === selectedId) : null;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="bg-compass-navy px-6 py-4 text-white">
        <h1 className="text-lg font-bold">Compass（仮称）</h1>
        <p className="text-sm text-slate-200">
          就労移行支援向け 適職マッチング支援ツール — 合成データによる MVP
        </p>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 gap-6 px-6 py-6">
        {/* 左: 支援員ナビ（S1 利用者選択） */}
        <aside className="w-56 shrink-0">
          <UserList
            users={users}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </aside>

        {/* 右: S2 適職マッチング結果（本人と一緒に見る想定） */}
        <main className="flex-1" aria-live="polite">
          {selectedUser ? (
            <MatchResults
              user={selectedUser}
              jobs={jobs}
              skillById={skillById}
              jobById={jobById}
              client={mockLlmClient}
            />
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
              左の一覧から利用者を選ぶと、職務単位の適職候補が
              <br />
              根拠・スキルパス・働き方フィットつきで表示されます。
            </div>
          )}
        </main>
      </div>

      <DisclaimerBanner />
    </div>
  );
}
