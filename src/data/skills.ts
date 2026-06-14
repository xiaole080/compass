import type { Skill } from "../types";

// 合成スキル体系（~12）。すべて架空。SPEC §12 の種から拡張。
export const skills: Skill[] = [
  { id: "s_html", name: "HTML/CSS", category: "IT" },
  { id: "s_test", name: "手動テスト", category: "IT" },
  { id: "s_autotest", name: "テスト自動化", category: "IT" },
  { id: "s_bugrep", name: "バグ報告の記述", category: "IT" },
  { id: "s_manual", name: "マニュアル理解", category: "作業" },
  { id: "s_pcbasic", name: "PC基本操作", category: "事務" },
  { id: "s_inquiry", name: "問い合わせ対応", category: "対人" },
  { id: "s_data", name: "データ入力", category: "事務" },
  { id: "s_excel", name: "表計算(Excel)", category: "事務" },
  { id: "s_doc", name: "文書作成", category: "事務" },
  { id: "s_check", name: "検品・確認作業", category: "作業" },
  { id: "s_assembly", name: "軽作業・組立", category: "作業" },
];

export const skillById: Record<string, Skill> = Object.fromEntries(
  skills.map((s) => [s.id, s]),
);
