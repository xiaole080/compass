// 倫理ガードレールの共有定数（design-risk-checklist.md 第1部 / CLAUDE.md §2）。

// 全画面に常設する「人間が最終判断」の趣旨。
export const HUMAN_DECIDES =
  "AIは観点の提示まで。最終判断は支援員と本人が行います。";

// AI観点パネルに必ず付ける固定免責（§6）。
export const AI_DISCLAIMER =
  "これは仮説です。最終判断は支援員が行ってください。";

// AIに出させない・作らない表現（診断・断定・支援方針の指示）。§6 禁止事項。
export const FORBIDDEN_AI_OUTPUT = [
  "診断",
  "障害です",
  "すべきです",
  "してください（指示）",
  "不適格",
  "不向き",
] as const;

export function hasForbiddenAiOutput(text: string): boolean {
  return FORBIDDEN_AI_OUTPUT.some((w) => text.includes(w));
}
