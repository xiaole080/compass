import type { FitBand } from "../types";

// 表示用の見た目マッピング。バンドの色は「優劣」ではなく中立〜温かいトーンにする。
// 要相談を赤(失敗色)にしない（CLAUDE.md §2-2: 不適格・不向きの示唆を避ける）。
export const bandStyle: Record<FitBand, string> = {
  高い: "bg-emerald-100 text-emerald-800 border-emerald-200",
  中程度: "bg-sky-100 text-sky-800 border-sky-200",
  要相談: "bg-amber-100 text-amber-900 border-amber-200",
};

// バンドの補足文（断定しない・あくまで「この職務との適合度の目安」）。
export const bandHint: Record<FitBand, string> = {
  高い: "この職務との適合度の目安：高い",
  中程度: "この職務との適合度の目安：中程度",
  要相談: "この職務との適合度の目安：要相談（一緒に確認しましょう）",
};
