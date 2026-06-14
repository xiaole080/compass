// 倫理ガードレールの共有定数（CLAUDE.md §2）。
// 文言を一箇所に集約し、テストで検証できるようにする（SPEC §9 倫理UI）。

// 全画面に常設する免責文。
export const DISCLAIMER = "AIは候補と理由の提示のみ。最終判断は支援員と本人。";

// 人を主語にした断定・不適格表示として作ってはいけない語（CLAUDE.md §2-2）。
export const FORBIDDEN_LABELS = [
  "不向き",
  "不適格",
  "向いていない",
  "向いてない",
  "無理",
] as const;

// 文字列に禁止語が含まれていないか（テスト・将来の実LLM出力点検に使う）。
export function hasForbiddenLabel(text: string): boolean {
  return FORBIDDEN_LABELS.some((w) => text.includes(w));
}
