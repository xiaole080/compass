import { describe, it, expect } from "vitest";
import { moodPoints, toPolyline, gentleTrend } from "./timeseries";
import type { CheckIn } from "./types";

const ci = (date: string, moodScore: number): CheckIn => ({
  id: date,
  userId: "u",
  type: "arrival",
  date,
  moodScore,
  sharedWithStaff: true,
});

describe("moodPoints", () => {
  it("日付順に整列する", () => {
    const pts = moodPoints([ci("2026-06-03", 2), ci("2026-06-01", 4)]);
    expect(pts.map((p) => p.date)).toEqual(["2026-06-01", "2026-06-03"]);
  });
});

describe("toPolyline", () => {
  it("値が高いほど y が小さい（上に描かれる）", () => {
    const out = toPolyline([{ date: "d", value: 5 }], { width: 100, height: 50 });
    expect(out).toBe("0,0"); // max=5 → 上端
  });
  it("最小値は下端", () => {
    const out = toPolyline([{ date: "d", value: 1 }], { width: 100, height: 50 });
    expect(out).toBe("0,50");
  });
  it("複数点は x が等間隔", () => {
    const out = toPolyline(
      [
        { date: "a", value: 3 },
        { date: "b", value: 3 },
        { date: "c", value: 3 },
      ],
      { width: 100, height: 50 },
    );
    expect(out).toBe("0,25 50,25 100,25");
  });
  it("空は空文字", () => {
    expect(toPolyline([], { width: 100, height: 50 })).toBe("");
  });
});

describe("gentleTrend（責めない言い回し・リスク#4）", () => {
  it("下降でも責めない", () => {
    const msg = gentleTrend([
      { date: "a", value: 4 },
      { date: "b", value: 2 },
    ]);
    expect(msg).not.toMatch(/悪化|ダメ|未達/);
  });
});
