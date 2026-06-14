import { describe, it, expect } from "vitest";
import { canUseApp, pendingScopes, CONSENT_SCOPES } from "./consent";
import type { Consent } from "./types";

const make = (
  granted: Partial<Record<(typeof CONSENT_SCOPES)[number], boolean>>,
): Consent[] =>
  Object.entries(granted).map(([scope, g], i) => ({
    id: `c${i}`,
    userId: "u-a",
    scope: scope as Consent["scope"],
    granted: g,
    version: "v1",
  }));

describe("canUseApp（収集・保管が必須・リスク#1）", () => {
  it("collect と store の両方に同意で利用可", () => {
    expect(canUseApp(make({ collect: true, store: true }), "u-a")).toBe(true);
  });
  it("どちらか欠けると利用不可", () => {
    expect(canUseApp(make({ collect: true }), "u-a")).toBe(false);
    expect(canUseApp(make({ store: true }), "u-a")).toBe(false);
  });
  it("ai_use は利用可否に影響しない（任意）", () => {
    expect(
      canUseApp(make({ collect: true, store: true, ai_use: false }), "u-a"),
    ).toBe(true);
  });
});

describe("pendingScopes（未記録のスコープ＝初回フロー判定）", () => {
  it("記録の無いスコープを返す", () => {
    expect(pendingScopes(make({ collect: true }), "u-a")).toEqual([
      "store",
      "ai_use",
    ]);
  });
  it("全て記録済みなら空", () => {
    expect(
      pendingScopes(make({ collect: true, store: false, ai_use: true }), "u-a"),
    ).toEqual([]);
  });
});
