import type { MatchCore } from "../matching";
import type { Job, Skill, User } from "../types";
import type { LlmClient } from "../llm";
import { bandStyle, bandHint } from "../matching/display";
import StaffPromptBlock from "./StaffPromptBlock";

interface Props {
  user: User;
  core: MatchCore;
  job: Job;
  skillById: Record<string, Skill>;
  client: LlmClient;
  rank: number;
}

// S2. 適職マッチング結果カード（SPEC §8）。
// 表示の絶対則: バンド主・数値は補助。根拠と次の一手を必ずセットで出す（CLAUDE.md §2-2・§2-5）。
export default function MatchCard({
  user,
  core,
  job,
  skillById,
  client,
  rank,
}: Props) {
  const skillName = (id: string) => skillById[id]?.name ?? id;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-slate-400">候補 {rank}</p>
          <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
          <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            {job.category}
          </span>
        </div>
        <div className="text-right">
          <span
            className={`inline-block rounded-full border px-3 py-1 text-sm font-semibold ${bandStyle[core.fitBand]}`}
          >
            {core.fitBand}
          </span>
          {/* 数値は二次的（目安）。人を主語にしない。 */}
          <p className="mt-1 text-xs text-slate-400">目安スコア {core.fitScore}</p>
        </div>
      </header>

      <p className="mt-2 text-xs text-slate-500">{bandHint[core.fitBand]}</p>

      {/* なぜ合う（根拠・必須） */}
      <section className="mt-4">
        <h4 className="text-sm font-semibold text-compass-teal">なぜ合うか</h4>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-700">
          {core.reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </section>

      {/* 必要スキルとのギャップ = スキルパス（次の一手） */}
      <section className="mt-4">
        <h4 className="text-sm font-semibold text-compass-teal">
          次の一手（スキルパス）
        </h4>
        {core.skillGaps.length === 0 ? (
          <p className="mt-1 text-sm text-slate-600">
            必要スキルはすべて到達しています。
          </p>
        ) : (
          <ul className="mt-1 space-y-1 text-sm text-slate-700">
            {core.skillGaps.map((g) => (
              <li key={g.skillId} className="flex items-center gap-2">
                <span className="rounded bg-teal-50 px-2 py-0.5 text-xs font-medium text-compass-teal">
                  {g.stepLabel}
                </span>
                <span>
                  {skillName(g.skillId)}（現在 {g.current} → 必要 {g.target}）
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 働き方フィット */}
      {core.workStyleFit.length > 0 && (
        <section className="mt-4">
          <h4 className="text-sm font-semibold text-compass-teal">
            働き方フィット
          </h4>
          <ul className="mt-1 flex flex-wrap gap-2">
            {core.workStyleFit.map((w, i) => (
              <li
                key={i}
                className="rounded-full bg-green-50 px-3 py-1 text-xs text-compass-green"
              >
                {w}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 支援員向け「対話のきっかけ」(staffPrompt)：LLM下書き・要確認（§2-6） */}
      <StaffPromptBlock user={user} job={job} core={core} client={client} />
    </article>
  );
}
