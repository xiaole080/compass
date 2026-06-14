import type { FitBand, Job, MatchResult, SkillGap, User } from "../types";
import { skillById } from "../data/skills";
import { WEIGHTS } from "./weights";

// マッチングの「説明可能なスコア」をすべて純粋関数で実装する（SPEC §6 / CLAUDE.md §4・§5）。
// staffPrompt（LLM下書き）は Phase 3 で付与するため、ここでは扱わない。
export type MatchCore = Omit<MatchResult, "staffPrompt">;

type SkillLookup = Record<string, { name: string }>;

const clamp01 = (n: number): number => Math.max(0, Math.min(1, n));

/**
 * skillFit: 必要スキルごとに min(user, required)/required を平均（0..1）。
 * min により過剰スキルは加点しすぎない（cap）。必要スキルが無い職務は 1。
 */
export function skillFit(user: User, job: Job): number {
  const reqIds = Object.keys(job.requiredSkills);
  if (reqIds.length === 0) return 1;
  let sum = 0;
  for (const id of reqIds) {
    const req = job.requiredSkills[id];
    const cur = user.skills[id] ?? 0;
    sum += Math.min(cur, req) / req;
  }
  return sum / reqIds.length;
}

/**
 * workStyleFit（数値・0..1）: 利用者が希望する条件のうち、職務側が満たす割合。
 * 希望が一つも無ければ中立（1）。lowDeadline は段階評価（low=1 / mid=0.5 / high=0）。
 */
export function workStyleFitScore(user: User, job: Job): number {
  const parts: number[] = [];
  if (user.workStyle.remote) parts.push(job.workStyle.remoteOk ? 1 : 0);
  if (user.workStyle.shortHours) parts.push(job.workStyle.shortHoursOk ? 1 : 0);
  if (user.workStyle.lowDeadline) {
    const p = job.workStyle.deadlinePressure;
    parts.push(p === "low" ? 1 : p === "mid" ? 0.5 : 0);
  }
  if (parts.length === 0) return 1;
  return parts.reduce((a, b) => a + b, 0) / parts.length;
}

/** stabilityFactor: 出席安定性を 0.9..1.0 の軽い係数として反映。 */
export function stabilityFactor(user: User): number {
  const f = WEIGHTS.stabilityFloor;
  return f + (1 - f) * clamp01(user.attendanceStability);
}

/** conditionFactor: 体調バンド × 締切プレッシャー の配慮係数（要配慮ほど高締切で減点）。 */
export function conditionFactor(user: User, job: Job): number {
  return WEIGHTS.condition[user.conditionBand][job.workStyle.deadlinePressure];
}

/** fitScore（0..100）。説明可能な合成スコア。 */
export function fitScore(user: User, job: Job): number {
  const base =
    WEIGHTS.skill * skillFit(user, job) +
    WEIGHTS.workStyle * workStyleFitScore(user, job);
  const score = 100 * base * stabilityFactor(user) * conditionFactor(user, job);
  return Math.round(score);
}

/**
 * バンド化（表示用・断定しない）。低い側は必ず "要相談"（CLAUDE.md §2-2）。
 */
export function toBand(score: number): FitBand {
  if (score >= WEIGHTS.bandHighMin) return "高い";
  if (score >= WEIGHTS.bandMidMin) return "中程度";
  return "要相談";
}

/**
 * skillGaps（= スキルパスの一歩）: 必要スキルのうち user < required のものだけ。
 * 差1 → "あと1段階"、差2以上 → "あと2段階"。
 */
export function skillGaps(user: User, job: Job): SkillGap[] {
  const gaps: SkillGap[] = [];
  for (const id of Object.keys(job.requiredSkills)) {
    const target = job.requiredSkills[id];
    const current = (user.skills[id] ?? 0) as SkillGap["current"];
    if (current < target) {
      const diff = target - current;
      gaps.push({
        skillId: id,
        current,
        target,
        stepLabel: diff >= 2 ? "あと2段階" : "あと1段階",
      });
    }
  }
  return gaps;
}

/** 合致した働き方条件（表示用ラベル）。 */
export function workStyleFitLabels(user: User, job: Job): string[] {
  const labels: string[] = [];
  if (user.workStyle.remote && job.workStyle.remoteOk)
    labels.push("在宅勤務が可能");
  if (user.workStyle.shortHours && job.workStyle.shortHoursOk)
    labels.push("時短勤務が可能");
  if (user.workStyle.lowDeadline && job.workStyle.deadlinePressure === "low")
    labels.push("締切プレッシャーが低い");
  return labels;
}

/**
 * reasons（必須・説明可能）。理由を出せない推薦は出さない（CLAUDE.md §2-5）。
 * skillById は参照カタログ（合成）。テスト用に差し替え可能。
 */
export function reasons(
  user: User,
  job: Job,
  lookup: SkillLookup = skillById,
): string[] {
  const out: string[] = [];

  const met = Object.keys(job.requiredSkills).filter(
    (id) => (user.skills[id] ?? 0) >= job.requiredSkills[id],
  );
  if (met.length > 0) {
    const names = met.map((id) => lookup[id]?.name ?? id).join("・");
    out.push(`必要スキルのうち ${names} が到達`);
  }

  const ws = workStyleFitLabels(user, job);
  if (ws.length > 0) {
    out.push(`希望の働き方（${ws.join("・")}）と一致`);
  }

  if (job.partnerHasOpenings) {
    out.push("提携先に求人がある");
  }

  // 強みの言及が出ない弱いマッチでも、選択肢を狭めず「育てれば届く」観点を出す。
  // 理由なき推薦は出さない（§2-5）／不向き表示にせず広げる方向（§2-7）。
  if (out.length === 0) {
    const reqIds = Object.keys(job.requiredSkills);
    if (reqIds.length > 0) {
      const nearest = reqIds.reduce((best, id) => {
        const gap = job.requiredSkills[id] - (user.skills[id] ?? 0);
        const bestGap = job.requiredSkills[best] - (user.skills[best] ?? 0);
        return gap < bestGap ? id : best;
      });
      out.push(
        `「${lookup[nearest]?.name ?? nearest}」を伸ばすと届きやすい職務です（スキルパス参照）`,
      );
    } else {
      out.push("働き方や関心を一緒に確認したい候補です");
    }
  }

  return out;
}

/** 1利用者 × 1職務 のマッチ結果（staffPrompt を除く）。 */
export function matchUserToJob(
  user: User,
  job: Job,
  lookup: SkillLookup = skillById,
): MatchCore {
  const score = fitScore(user, job);
  return {
    jobId: job.id,
    fitScore: score,
    fitBand: toBand(score),
    reasons: reasons(user, job, lookup),
    skillGaps: skillGaps(user, job),
    workStyleFit: workStyleFitLabels(user, job),
  };
}

/**
 * 1利用者に対する上位 N 件（既定3）。fitScore 降順。
 * 並びを狭めて「決定」するものではなく、根拠つき候補の提示（CLAUDE.md §2-1・§2-7）。
 */
export function matchUser(
  user: User,
  jobs: Job[],
  topN = 3,
  lookup: SkillLookup = skillById,
): MatchCore[] {
  return jobs
    .map((job) => matchUserToJob(user, job, lookup))
    .sort((a, b) => b.fitScore - a.fitScore)
    .slice(0, topN);
}
