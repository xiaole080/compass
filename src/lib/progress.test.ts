import { describe, it, expect } from "vitest";
import { summarize, encouragement } from "./progress";

describe("summarize", () => {
  it("状態を集計する", () => {
    const p = summarize(["done", "doing", "todo", "done"]);
    expect(p).toMatchObject({ total: 4, done: 2, doing: 1, todo: 1, movedForward: 3 });
  });
});

describe("encouragement（追い詰めない・リスク#4）", () => {
  it("0件でも責めない", () => {
    const msg = encouragement(summarize(["todo", "todo"]));
    expect(msg).not.toMatch(/未達成|遅れ|できていない/);
  });
  it("空でも前向き", () => {
    expect(encouragement(summarize([]))).toContain("一歩");
  });
  it("全完了をねぎらう", () => {
    expect(encouragement(summarize(["done", "done"]))).toContain("すべて");
  });
});
