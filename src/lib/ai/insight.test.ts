import { describe, it, expect } from "vitest";
import { generateInsights, INSIGHT_MODEL } from "./insight";
import { AI_DISCLAIMER, hasForbiddenAiOutput } from "../ethics";
import type { CheckIn } from "../types";

const ci = (id: string, date: string, moodScore: number): CheckIn => ({
  id,
  userId: "u",
  type: "arrival",
  date,
  moodScore,
  sharedWithStaff: true,
});

// 2026-06-01 は月曜。以降 02火 03水 ... 08月 ...
const lowMondays: CheckIn[] = [
  ci("a", "2026-06-01", 2), // 月
  ci("b", "2026-06-02", 4),
  ci("c", "2026-06-08", 1), // 月
  ci("d", "2026-06-09", 4),
];

describe("generateInsights（観点提示・§6）", () => {
  it("決定論的（同じ入力→同じ出力）", () => {
    expect(JSON.stringify(generateInsights(lowMondays))).toBe(
      JSON.stringify(generateInsights(lowMondays)),
    );
  });

  it("必ず固定の免責を付ける", () => {
    expect(generateInsights(lowMondays).disclaimer).toBe(AI_DISCLAIMER);
  });

  it("各観点に根拠参照(source_refs)が付く", () => {
    const r = generateInsights(lowMondays);
    expect(r.observations.length).toBeGreaterThan(0);
    for (const o of r.observations) {
      expect(o.sourceRefs.length).toBeGreaterThan(0);
    }
  });

  it("低めの曜日の偏りを観点として出す（断定しない）", () => {
    const r = generateInsights(lowMondays);
    const text = r.observations.map((o) => o.observation).join("\n");
    expect(text).toContain("月曜日");
    expect(text).toMatch(/要確認|かもしれません/);
  });

  it("診断・断定・指示の禁止語を含まない（§6）", () => {
    const r = generateInsights(lowMondays);
    for (const o of r.observations) {
      expect(hasForbiddenAiOutput(o.observation), o.observation).toBe(false);
    }
  });

  it("記録が無ければ観点は空（モデル/免責は付く）", () => {
    const r = generateInsights([]);
    expect(r.observations).toEqual([]);
    expect(r.model).toBe(INSIGHT_MODEL);
    expect(r.disclaimer).toBe(AI_DISCLAIMER);
  });
});
