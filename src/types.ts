// ドメイン型。SPEC.md §5 の定義に一致させる。すべて仮名・合成データ前提。

export type SkillCategory = "IT" | "事務" | "対人" | "作業";

export interface Skill {
  id: string; // "s_html"
  name: string; // "HTML/CSS"
  category: SkillCategory;
}

export type Level = 0 | 1 | 2 | 3; // 0:未経験 1:入門 2:実務基礎 3:実務

export interface WorkStylePrefs {
  remote: boolean; // 在宅希望
  shortHours: boolean; // 時短希望
  lowDeadline: boolean; // 締切プレッシャーは低い方がよい
}

export interface User {
  id: string; // "U001"
  alias: string; // "利用者A"
  skills: Record<string, Level>; // skillId -> 到達度
  attendanceStability: number; // 0.0–1.0 出席/通所の安定性
  workStyle: WorkStylePrefs; // 希望する働き方
  accommodations: string[]; // 必要な配慮（自由記述・合成）
  // 体調は粗いバンドのみ（最小化）。数値の健康データは持たない。
  conditionBand: "安定" | "波あり" | "要配慮";
  aptitudeSummary: string; // 既存の適性検定の要約（合成・参考の一つ）
  interviewNote: string; // 面談メモ（自由記述・合成）→ LLMで特徴抽出の対象
}

export interface Job {
  id: string; // "J001"
  title: string; // "QA・テスター"
  category: SkillCategory;
  jobTagId: string | null; // 将来: 厚労省 job tag 参照（MVPはnull可）
  requiredSkills: Record<string, Level>; // skillId -> 必要到達度
  workStyle: {
    remoteOk: boolean;
    shortHoursOk: boolean;
    deadlinePressure: "low" | "mid" | "high";
  };
  partnerHasOpenings: boolean; // 提携先に求人があるか（合成）
}

export interface SkillGap {
  skillId: string;
  current: Level;
  target: Level;
  stepLabel: string; // "到達" | "あと1段階" | "あと2段階"
}

export type FitBand = "高い" | "中程度" | "要相談"; // 低い側は必ず "要相談"

export interface MatchResult {
  jobId: string;
  fitScore: number; // 0–100（内部値）
  fitBand: FitBand; // 表示は基本こちら（"目安"として）
  reasons: string[]; // なぜ合うか（説明可能・必須）
  skillGaps: SkillGap[]; // 足りない分 = 次の一手
  workStyleFit: string[]; // 合致した働き方条件
  staffPrompt: string; // 支援員向け「対話のきっかけ」(LLM下書き・要確認)
}
