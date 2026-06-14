import { describe, it, expect } from "vitest";
import { skills, users, jobs, skillById } from "./index";

// Phase 0 のサニティ: 合成データが SPEC §12 の目標規模と整合し、参照が壊れていないこと。
describe("synthetic data integrity", () => {
  it("目標規模を満たす（skills~12 / users~6 / jobs~10）", () => {
    expect(skills.length).toBeGreaterThanOrEqual(12);
    expect(users.length).toBeGreaterThanOrEqual(6);
    expect(jobs.length).toBeGreaterThanOrEqual(10);
  });

  it("id が一意である", () => {
    const uniq = (xs: string[]) => new Set(xs).size === xs.length;
    expect(uniq(skills.map((s) => s.id))).toBe(true);
    expect(uniq(users.map((u) => u.id))).toBe(true);
    expect(uniq(jobs.map((j) => j.id))).toBe(true);
  });

  it("users と jobs が参照する skillId は全て skills に存在する", () => {
    for (const u of users) {
      for (const id of Object.keys(u.skills)) {
        expect(skillById[id], `user ${u.id} -> ${id}`).toBeDefined();
      }
    }
    for (const j of jobs) {
      for (const id of Object.keys(j.requiredSkills)) {
        expect(skillById[id], `job ${j.id} -> ${id}`).toBeDefined();
      }
    }
  });

  it("attendanceStability は 0..1 の範囲", () => {
    for (const u of users) {
      expect(u.attendanceStability).toBeGreaterThanOrEqual(0);
      expect(u.attendanceStability).toBeLessThanOrEqual(1);
    }
  });
});
