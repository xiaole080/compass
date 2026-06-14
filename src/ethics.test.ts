import { describe, it, expect } from "vitest";
import { users } from "./data/users";
import { jobs, jobById } from "./data/jobs";
import { matchUser } from "./matching";
import { bandHint, bandStyle } from "./matching/display";
import { MockLlmClient } from "./llm";
import { DISCLAIMER, hasForbiddenLabel } from "./ethics";

const client = new MockLlmClient();

// SPEC §9「倫理UI」の機械検証。CLAUDE.md §2 を満たし続けるための回帰防止。
describe("倫理ガードレール（全合成データを横断）", () => {
  it("どの候補も根拠(reasons)が空でない（理由なき推薦を出さない・§2-5）", () => {
    for (const u of users) {
      for (const core of matchUser(u, jobs, jobs.length)) {
        expect(core.reasons.length, `${u.id} -> ${core.jobId}`).toBeGreaterThan(
          0,
        );
      }
    }
  });

  it("バンドは 高い/中程度/要相談 のみ（不適格表示を作らない・§2-2）", () => {
    const allowed = new Set(["高い", "中程度", "要相談"]);
    for (const u of users) {
      for (const core of matchUser(u, jobs, jobs.length)) {
        expect(allowed.has(core.fitBand)).toBe(true);
      }
    }
  });

  it("reasons / 表示文言に禁止語(不向き等)が無い", () => {
    for (const u of users) {
      for (const core of matchUser(u, jobs, jobs.length)) {
        for (const r of core.reasons) {
          expect(hasForbiddenLabel(r), r).toBe(false);
        }
      }
    }
    for (const v of [...Object.values(bandHint), ...Object.keys(bandStyle)]) {
      expect(hasForbiddenLabel(v), v).toBe(false);
    }
  });

  it("要相談バンドは赤(失敗色)で表現しない", () => {
    expect(bandStyle["要相談"]).not.toMatch(/red/);
  });

  it("LLM下書き(staffPrompt)に禁止語が無く、自動確定しない締めを含む", async () => {
    for (const u of users) {
      const top = matchUser(u, jobs, 1)[0];
      const out = await client.generateStaffPrompt({
        user: u,
        job: jobById[top.jobId],
        result: top,
      });
      expect(hasForbiddenLabel(out), `${u.id}`).toBe(false);
      expect(out).toContain("決めるのは支援員と本人");
    }
  });

  it("免責文は規約どおり", () => {
    expect(DISCLAIMER).toBe("AIは候補と理由の提示のみ。最終判断は支援員と本人。");
  });
});
