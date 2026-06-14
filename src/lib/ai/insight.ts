import type { CheckIn } from "../types";
import { AI_DISCLAIMER, hasForbiddenAiOutput } from "../ethics";

// AI観点提示（§6）。結論・診断・支援方針の指示は出さない。「気づきの観点＋根拠参照＋免責」のみ。
// 決定論的・オフライン（乱数/外部I/Oなし）。入力は呼び出し側で「同意済み・共有済み」に絞ったもの。
// 本人専用メモは構造上ここに渡らない。

export const INSIGHT_MODEL = "mock-deterministic-v1";

export interface Observation {
  observation: string; // 観点（断定しない）
  sourceRefs: string[]; // 根拠データ参照（check-in id 等）
}

export interface InsightResult {
  observations: Observation[];
  disclaimer: string;
  model: string;
}

const WEEKDAY_JP = ["日", "月", "火", "水", "木", "金", "土"];

function weekdayOf(dateStr: string): number {
  return new Date(`${dateStr}T00:00:00Z`).getUTCDay();
}

const avg = (xs: number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;

/**
 * 共有されたセルフチェックから「観点」を導く。
 * - 低め(2以下)の日が特定曜日に偏っていないか
 * - 前半と後半で記録の調子が変化していないか
 * いずれも「要確認」「かもしれません」と保留し、支援員の対話に渡す。
 */
export function generateInsights(checkIns: CheckIn[]): InsightResult {
  const sorted = [...checkIns].sort((a, b) => a.date.localeCompare(b.date));
  const observations: Observation[] = [];

  if (sorted.length === 0) {
    return { observations, disclaimer: AI_DISCLAIMER, model: INSIGHT_MODEL };
  }

  // 観点1: 低めの日の曜日の偏り
  const low = sorted.filter((c) => c.moodScore <= 2);
  if (low.length > 0) {
    const byWeekday = new Map<number, string[]>();
    for (const c of low) {
      const w = weekdayOf(c.date);
      byWeekday.set(w, [...(byWeekday.get(w) ?? []), c.id]);
    }
    let topW = -1;
    let topIds: string[] = [];
    for (const [w, ids] of byWeekday) {
      if (ids.length > topIds.length) {
        topW = w;
        topIds = ids;
      }
    }
    if (topIds.length >= 2) {
      observations.push({
        observation: `直近の記録では ${WEEKDAY_JP[topW]}曜日に調子が低めの日が ${topIds.length} 回見られます。タイミングを一緒に確認できるかもしれません（要確認）。`,
        sourceRefs: topIds,
      });
    } else {
      observations.push({
        observation: `調子が低めの記録が ${low.length} 回ありました。背景を本人と一緒に振り返れるかもしれません（要確認）。`,
        sourceRefs: low.map((c) => c.id),
      });
    }
  }

  // 観点2: 前半 vs 後半の変化
  if (sorted.length >= 4) {
    const mid = Math.floor(sorted.length / 2);
    const firstAvg = avg(sorted.slice(0, mid).map((c) => c.moodScore));
    const lastAvg = avg(sorted.slice(mid).map((c) => c.moodScore));
    const diff = lastAvg - firstAvg;
    if (Math.abs(diff) >= 0.5) {
      const dir = diff > 0 ? "上向き" : "落ち着き気味";
      observations.push({
        observation: `記録の後半は前半に比べて ${dir} の傾向が見られます（あくまで記録上の変化です）。`,
        sourceRefs: sorted.map((c) => c.id),
      });
    }
  }

  if (observations.length === 0) {
    observations.push({
      observation:
        "共有された記録からは、今のところ目立った偏りは見られません。",
      sourceRefs: sorted.map((c) => c.id),
    });
  }

  // 安全網: 禁止表現（診断・断定・指示）を含む観点は出さない（§6）。
  const safe = observations.filter((o) => !hasForbiddenAiOutput(o.observation));

  return { observations: safe, disclaimer: AI_DISCLAIMER, model: INSIGHT_MODEL };
}
