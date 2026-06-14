import { useEffect, useState } from "react";
import type { Job, User } from "../types";
import type { MatchCore } from "../matching";
import type { LlmClient } from "../llm";

interface Props {
  user: User;
  job: Job;
  core: MatchCore;
  client: LlmClient;
}

// 支援員向け「対話のきっかけ」。LLM出力は必ず "下書き" 扱い（CLAUDE.md §2-6）。
// 「AIの下書き・要確認」タグ + 編集／非表示の導線つき。自動確定しない。
export default function StaffPromptBlock({ user, job, core, client }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let alive = true;
    setDraft(null);
    setEditing(false);
    setHidden(false);
    client
      .generateStaffPrompt({ user, job, result: core })
      .then((text) => {
        if (alive) setDraft(text);
      });
    return () => {
      alive = false;
    };
  }, [client, user, job, core]);

  if (hidden) {
    return (
      <section className="mt-4 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => setHidden(false)}
          className="text-xs text-slate-500 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-teal"
        >
          対話のきっかけ（AI下書き）を再表示
        </button>
      </section>
    );
  }

  return (
    <section className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-amber-900">
          支援員向け：対話のきっかけ
        </h4>
        <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-900">
          AIの下書き・要確認
        </span>
      </div>

      {draft === null ? (
        <p className="mt-2 text-sm text-amber-800" aria-live="polite">
          下書きを生成中…
        </p>
      ) : editing ? (
        <div className="mt-2">
          <label htmlFor={`draft-${job.id}`} className="sr-only">
            対話のきっかけの編集
          </label>
          <textarea
            id={`draft-${job.id}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={5}
            className="w-full rounded border border-amber-300 bg-white p-2 text-sm text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-teal"
          />
        </div>
      ) : (
        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">
          {draft}
        </p>
      )}

      <div className="mt-2 flex gap-3 text-xs">
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          disabled={draft === null}
          className="font-medium text-compass-teal underline disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-teal"
        >
          {editing ? "編集を終える" : "編集"}
        </button>
        <button
          type="button"
          onClick={() => setHidden(true)}
          className="text-slate-500 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-teal"
        >
          非表示
        </button>
      </div>
    </section>
  );
}
