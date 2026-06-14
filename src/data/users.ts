import type { User } from "../types";

// 合成利用者（~6）。すべて仮名・架空。実在の個人情報は一切含まない（CLAUDE.md §2-4）。
export const users: User[] = [
  {
    id: "U001",
    alias: "利用者A",
    skills: { s_test: 3, s_pcbasic: 3, s_autotest: 1, s_bugrep: 1, s_html: 1 },
    attendanceStability: 0.85,
    workStyle: { remote: true, shortHours: true, lowDeadline: true },
    accommodations: ["静かな環境", "指示は文章で"],
    conditionBand: "波あり",
    aptitudeSummary: "手順の正確さ・注意の持続が高い傾向（合成）",
    interviewNote:
      "細かい確認作業が得意。締切が厳しいと体調を崩しやすい（合成メモ）",
  },
  {
    id: "U002",
    alias: "利用者B",
    skills: { s_pcbasic: 3, s_data: 3, s_excel: 2, s_doc: 2, s_inquiry: 1 },
    attendanceStability: 0.92,
    workStyle: { remote: false, shortHours: false, lowDeadline: false },
    accommodations: ["作業手順の可視化"],
    conditionBand: "安定",
    aptitudeSummary: "定型作業の正確さと速度が安定（合成）",
    interviewNote:
      "数字の入力ミスが少なく、ルーティン業務を淡々と続けられる（合成メモ）",
  },
  {
    id: "U003",
    alias: "利用者C",
    skills: { s_inquiry: 2, s_doc: 2, s_pcbasic: 2, s_manual: 2 },
    attendanceStability: 0.7,
    workStyle: { remote: true, shortHours: true, lowDeadline: true },
    accommodations: ["対人ストレスへの配慮", "休憩の柔軟さ"],
    conditionBand: "要配慮",
    aptitudeSummary: "傾聴・言葉での説明が丁寧（合成）",
    interviewNote:
      "人と話すこと自体は得意だが、繁忙時間帯が続くと疲れやすい（合成メモ）",
  },
  {
    id: "U004",
    alias: "利用者D",
    skills: { s_html: 2, s_pcbasic: 2, s_test: 1, s_doc: 1 },
    attendanceStability: 0.8,
    workStyle: { remote: true, shortHours: false, lowDeadline: false },
    accommodations: ["視覚的な指示"],
    conditionBand: "安定",
    aptitudeSummary: "見た目の構成・配置への感度が高い（合成）",
    interviewNote:
      "Web ページの見た目を整える作業に関心が強い。独学で HTML を触っている（合成メモ）",
  },
  {
    id: "U005",
    alias: "利用者E",
    skills: { s_check: 3, s_assembly: 3, s_manual: 2, s_pcbasic: 1 },
    attendanceStability: 0.95,
    workStyle: { remote: false, shortHours: false, lowDeadline: true },
    accommodations: ["明確な完了基準"],
    conditionBand: "安定",
    aptitudeSummary: "手先の正確さ・集中の持続が高い（合成）",
    interviewNote:
      "同じ品質基準を守り続ける作業が向いている。PC は基本操作のみ（合成メモ）",
  },
  {
    id: "U006",
    alias: "利用者F",
    skills: { s_pcbasic: 2, s_data: 2, s_inquiry: 2, s_excel: 1, s_manual: 2 },
    attendanceStability: 0.6,
    workStyle: { remote: true, shortHours: true, lowDeadline: true },
    accommodations: ["体調に応じた時短", "在宅中心"],
    conditionBand: "要配慮",
    aptitudeSummary: "幅広い軽作業に対応できるが波がある（合成）",
    interviewNote:
      "在宅・時短なら安定して取り組める。通所が続くと負担が大きい（合成メモ）",
  },
];

export const userById: Record<string, User> = Object.fromEntries(
  users.map((u) => [u.id, u]),
);
