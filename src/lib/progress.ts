import type { TaskState } from "./types";

// 進捗の集計と「追い詰めない」言い回し（リスク#4）。
// 完了率を成績のように見せず、「動いていること」を主役にする。

export interface Progress {
  total: number;
  done: number;
  doing: number;
  todo: number;
  movedForward: number; // done + doing
}

export function summarize(states: TaskState[]): Progress {
  const done = states.filter((s) => s === "done").length;
  const doing = states.filter((s) => s === "doing").length;
  const todo = states.filter((s) => s === "todo").length;
  return { total: states.length, done, doing, todo, movedForward: done + doing };
}

/**
 * 励ましの一言。数値で断罪しない。0 でも責めず、これからを示す。
 */
export function encouragement(p: Progress): string {
  if (p.total === 0) return "まずは小さな一歩から、一緒に決めていきましょう。";
  if (p.movedForward === 0)
    return "今日はここまで来られました。動き出すタイミングは人それぞれで大丈夫です。";
  if (p.done === p.total)
    return `${p.total} 個すべてに取り組めました。よく続けてきましたね。`;
  return `${p.total} 個のうち ${p.movedForward} 個が動いています。進んでいる手応えを大切に。`;
}

export const STATE_LABEL: Record<TaskState, string> = {
  todo: "未着手",
  doing: "進行中",
  done: "できた",
};
