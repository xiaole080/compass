import type { Job, MatchResult, User } from "../types";
import { skillById } from "../data/skills";
import type { LlmClient } from "./types";

// 決定論的・オフラインの Mock。テンプレートから staffPrompt を生成する（SPEC §7）。
// 同じ入力には必ず同じ出力（乱数・時刻・外部I/Oを使わない）。実PIIは外に出さない。
export class MockLlmClient implements LlmClient {
  private readonly skillName: (id: string) => string;

  constructor(lookup: Record<string, { name: string }> = skillById) {
    this.skillName = (id) => lookup[id]?.name ?? id;
  }

  async extractFeaturesFromNote(
    note: string,
  ): Promise<Partial<Pick<User, "skills" | "accommodations">>> {
    // MVPでは未使用。将来の差し替え点として、決定論的な簡易キーワード抽出のみ。
    const accommodations: string[] = [];
    if (note.includes("静か")) accommodations.push("静かな環境");
    if (note.includes("締切")) accommodations.push("締切への配慮");
    if (note.includes("在宅")) accommodations.push("在宅中心");
    return accommodations.length > 0 ? { accommodations } : {};
  }

  async generateStaffPrompt(input: {
    user: User;
    job: Job;
    result: Omit<MatchResult, "staffPrompt">;
  }): Promise<string> {
    const { user, job, result } = input;
    const lines: string[] = [];

    lines.push(
      `${user.alias} さんと「${job.title}」について話すなら、次のような切り出しはいかがでしょう。`,
    );

    const topReason = result.reasons[0];
    if (topReason) {
      lines.push(`・まず強みとして「${topReason}」を一緒に確認する。`);
    }

    const topGap = result.skillGaps[0];
    if (topGap) {
      lines.push(
        `・次の一歩として「${this.skillName(topGap.skillId)}：${topGap.stepLabel}」に触れ、具体的な目標を一緒に描く。`,
      );
    }

    if (result.workStyleFit.length > 0) {
      lines.push(
        `・働き方（${result.workStyleFit.join("・")}）が希望に合う点も、本人の感触を確かめる。`,
      );
    }

    lines.push(
      "※ これは対話のきっかけの下書きです。決めるのは支援員と本人です。",
    );

    return lines.join("\n");
  }
}

// 既定のシングルトン（アプリ全体で使い回す）。
export const mockLlmClient: LlmClient = new MockLlmClient();
