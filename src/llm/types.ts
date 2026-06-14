import type { Job, MatchResult, User } from "../types";

// LLM はインターフェース越しに使う（CLAUDE.md §4 / SPEC §7）。
// MVP の既定は MockLlmClient（決定論的・オフライン・API不要・PIIを外に出さない）。
export interface LlmClient {
  // 面談メモ等の自由記述 → 構造化特徴（将来用。MVPは口だけ用意）。
  extractFeaturesFromNote(
    note: string,
  ): Promise<Partial<Pick<User, "skills" | "accommodations">>>;

  // マッチ結果 → 支援員向け「対話のきっかけ」下書き。
  generateStaffPrompt(input: {
    user: User;
    job: Job;
    result: Omit<MatchResult, "staffPrompt">;
  }): Promise<string>;
}
