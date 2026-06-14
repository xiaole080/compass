import { describe, it, expect } from "vitest";
import { userById } from "../data/users";
import { jobById } from "../data/jobs";
import { matchUserToJob } from "../matching";
import { MockLlmClient } from "./mockClient";

const client = new MockLlmClient();

describe("MockLlmClient.generateStaffPrompt（決定論的・下書き）", () => {
  const user = userById["U001"];
  const job = jobById["J001"];
  const result = matchUserToJob(user, job);

  it("同じ入力には同じ出力（決定論的）", async () => {
    const a = await client.generateStaffPrompt({ user, job, result });
    const b = await client.generateStaffPrompt({ user, job, result });
    expect(a).toBe(b);
  });

  it("仮名・職務名・根拠・次の一手を含む", async () => {
    const out = await client.generateStaffPrompt({ user, job, result });
    expect(out).toContain("利用者A");
    expect(out).toContain("QA・テスター");
    expect(out).toContain(result.reasons[0]);
    // 次の一手（スキルパス）に言及
    expect(out).toContain("テスト自動化");
  });

  it("『決めるのは支援員と本人』の趣旨で締める（自動確定しない）", async () => {
    const out = await client.generateStaffPrompt({ user, job, result });
    expect(out).toContain("決めるのは支援員と本人");
  });
});

describe("MockLlmClient.extractFeaturesFromNote（決定論的・MVP未使用）", () => {
  it("キーワードに応じた配慮を返す", async () => {
    const f = await client.extractFeaturesFromNote("静かな環境で、締切は緩めが良い");
    expect(f.accommodations).toContain("静かな環境");
    expect(f.accommodations).toContain("締切への配慮");
  });
  it("該当なしなら空", async () => {
    const f = await client.extractFeaturesFromNote("特記なし");
    expect(f.accommodations).toBeUndefined();
  });
});
