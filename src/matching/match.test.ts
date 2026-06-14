import { describe, it, expect } from "vitest";
import type { Job, User } from "../types";
import { userById } from "../data/users";
import { jobById, jobs } from "../data/jobs";
import {
  skillFit,
  workStyleFitScore,
  stabilityFactor,
  conditionFactor,
  fitScore,
  toBand,
  skillGaps,
  matchUserToJob,
  matchUser,
} from "./match";

describe("toBand（断定しない・低い側は要相談）", () => {
  it("閾値で 高い/中程度/要相談 に分かれる", () => {
    expect(toBand(75)).toBe("高い");
    expect(toBand(74)).toBe("中程度");
    expect(toBand(50)).toBe("中程度");
    expect(toBand(49)).toBe("要相談");
    expect(toBand(0)).toBe("要相談");
  });
});

describe("skillFit（過剰スキルは加点しすぎない）", () => {
  const job: Job = {
    id: "JT",
    title: "t",
    category: "IT",
    jobTagId: null,
    requiredSkills: { a: 2 },
    workStyle: { remoteOk: true, shortHoursOk: true, deadlinePressure: "low" },
    partnerHasOpenings: true,
  };
  const mk = (lvl: number): User => ({
    id: "UT",
    alias: "t",
    skills: { a: lvl as 0 | 1 | 2 | 3 },
    attendanceStability: 1,
    workStyle: { remote: false, shortHours: false, lowDeadline: false },
    accommodations: [],
    conditionBand: "安定",
    aptitudeSummary: "",
    interviewNote: "",
  });

  it("必要を満たすと 1、超えても 1 で頭打ち（cap）", () => {
    expect(skillFit(mk(2), job)).toBe(1);
    expect(skillFit(mk(3), job)).toBe(1); // 過剰でも 1.5 にならない
  });
  it("不足は比例（1/2）、未保有は 0", () => {
    expect(skillFit(mk(1), job)).toBe(0.5);
    expect(skillFit(mk(0), job)).toBe(0);
  });
});

describe("workStyleFitScore（希望充足の割合・締切は段階）", () => {
  const base = (p: "low" | "mid" | "high"): Job => ({
    id: "J",
    title: "t",
    category: "IT",
    jobTagId: null,
    requiredSkills: {},
    workStyle: { remoteOk: true, shortHoursOk: true, deadlinePressure: p },
    partnerHasOpenings: true,
  });
  const wants = (lowDeadline: boolean): User => ({
    id: "U",
    alias: "t",
    skills: {},
    attendanceStability: 1,
    workStyle: { remote: false, shortHours: false, lowDeadline },
    accommodations: [],
    conditionBand: "安定",
    aptitudeSummary: "",
    interviewNote: "",
  });

  it("希望が無ければ中立 1", () => {
    expect(workStyleFitScore(wants(false), base("high"))).toBe(1);
  });
  it("低締切希望 × 高締切職務は 0（減点方向）", () => {
    expect(workStyleFitScore(wants(true), base("high"))).toBe(0);
  });
  it("低締切希望 × 中締切は 0.5", () => {
    expect(workStyleFitScore(wants(true), base("mid"))).toBe(0.5);
  });
});

describe("stabilityFactor / conditionFactor", () => {
  const u = (stab: number, band: User["conditionBand"]): User => ({
    id: "U",
    alias: "t",
    skills: {},
    attendanceStability: stab,
    workStyle: { remote: false, shortHours: false, lowDeadline: false },
    accommodations: [],
    conditionBand: band,
    aptitudeSummary: "",
    interviewNote: "",
  });
  const job = (p: "low" | "mid" | "high"): Job => ({
    id: "J",
    title: "t",
    category: "IT",
    jobTagId: null,
    requiredSkills: {},
    workStyle: { remoteOk: true, shortHoursOk: true, deadlinePressure: p },
    partnerHasOpenings: true,
  });

  it("stabilityFactor は 0.9..1.0", () => {
    expect(stabilityFactor(u(0, "安定"))).toBeCloseTo(0.9);
    expect(stabilityFactor(u(1, "安定"))).toBeCloseTo(1.0);
    expect(stabilityFactor(u(0.85, "安定"))).toBeCloseTo(0.985);
  });
  it("要配慮 × 高締切で減点、安定では影響なし", () => {
    expect(conditionFactor(u(1, "要配慮"), job("high"))).toBe(0.8);
    expect(conditionFactor(u(1, "安定"), job("high"))).toBe(1.0);
  });
});

describe("U001 × J001（SPEC §12 の期待値）", () => {
  const U001 = userById["U001"];
  const J001 = jobById["J001"];

  it("適合度の目安は 高い（≈81）", () => {
    const score = fitScore(U001, J001);
    expect(score).toBe(81);
    expect(toBand(score)).toBe("高い");
  });

  it("スキルギャップは テスト自動化・バグ報告 が あと1段階", () => {
    const gaps = skillGaps(U001, J001);
    const byId = Object.fromEntries(gaps.map((g) => [g.skillId, g]));
    expect(byId["s_autotest"]?.stepLabel).toBe("あと1段階");
    expect(byId["s_bugrep"]?.stepLabel).toBe("あと1段階");
    // 既に到達している s_test / s_pcbasic はギャップに出ない
    expect(byId["s_test"]).toBeUndefined();
    expect(byId["s_pcbasic"]).toBeUndefined();
  });

  it("根拠(reasons)が空でない（理由なき推薦を出さない）", () => {
    const core = matchUserToJob(U001, J001);
    expect(core.reasons.length).toBeGreaterThan(0);
    expect(core.workStyleFit).toContain("在宅勤務が可能");
  });
});

describe("matchUser（上位N・降順）", () => {
  const U001 = userById["U001"];

  it("既定で上位3件、fitScore 降順", () => {
    const top = matchUser(U001, jobs);
    expect(top).toHaveLength(3);
    for (let i = 1; i < top.length; i++) {
      expect(top[i - 1].fitScore).toBeGreaterThanOrEqual(top[i].fitScore);
    }
  });

  it("U001 の最上位は QA・テスター(J001)", () => {
    const top = matchUser(U001, jobs);
    expect(top[0].jobId).toBe("J001");
  });

  it("staffPrompt は含まない（LLMは Phase 3）", () => {
    const top = matchUser(U001, jobs);
    expect("staffPrompt" in top[0]).toBe(false);
  });
});
