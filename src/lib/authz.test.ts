import { describe, it, expect } from "vitest";
import {
  canViewUserData,
  canViewPrivateNote,
  canViewSharedRecord,
  assignedUserIds,
  aiInputAllowed,
  buildAiInputRefs,
  isStaffOf,
} from "./authz";
import type { Assignment, Consent } from "./types";
import type { Viewer as V } from "./authz";

const assignments: Assignment[] = [
  { id: "as-1", userId: "u-a", staffId: "s-x", active: true },
  { id: "as-2", userId: "u-c", staffId: "s-x", active: false }, // 解除済み
];

const userA: V = { id: "u-a", role: "user" };
const userB: V = { id: "u-b", role: "user" };
const staffX: V = { id: "s-x", role: "staff" };
const admin: V = { id: "adm", role: "admin" };

describe("canViewUserData（自分/担当のみ・リスク#3）", () => {
  it("利用者は自分のデータのみ、他人は不可", () => {
    expect(canViewUserData(userA, "u-a", assignments)).toBe(true);
    expect(canViewUserData(userA, "u-b", assignments)).toBe(false);
  });
  it("支援員は担当利用者のみ、担当外は不可", () => {
    expect(canViewUserData(staffX, "u-a", assignments)).toBe(true);
    expect(canViewUserData(staffX, "u-b", assignments)).toBe(false);
  });
  it("解除済み assignment は担当に数えない", () => {
    expect(isStaffOf("s-x", "u-c", assignments)).toBe(false);
    expect(canViewUserData(staffX, "u-c", assignments)).toBe(false);
  });
  it("admin はケアデータを閲覧しない", () => {
    expect(canViewUserData(admin, "u-a", assignments)).toBe(false);
  });
});

describe("canViewPrivateNote（本人のみ・リスク#5）", () => {
  it("本人だけが見られる。支援員・admin は不可", () => {
    expect(canViewPrivateNote(userA, "u-a")).toBe(true);
    expect(canViewPrivateNote(staffX, "u-a")).toBe(false);
    expect(canViewPrivateNote(admin, "u-a")).toBe(false);
    expect(canViewPrivateNote(userB, "u-a")).toBe(false);
  });
});

describe("canViewSharedRecord（支援員は共有された行のみ）", () => {
  const shared = { userId: "u-a", sharedWithStaff: true };
  const notShared = { userId: "u-a", sharedWithStaff: false };
  it("本人は共有可否に関わらず自分の記録を見られる", () => {
    expect(canViewSharedRecord(userA, notShared, assignments)).toBe(true);
  });
  it("支援員は shared=true のみ。非共有は見えない", () => {
    expect(canViewSharedRecord(staffX, shared, assignments)).toBe(true);
    expect(canViewSharedRecord(staffX, notShared, assignments)).toBe(false);
  });
  it("担当外の支援員は共有済みでも見えない", () => {
    const other: V = { id: "s-y", role: "staff" };
    expect(canViewSharedRecord(other, shared, assignments)).toBe(false);
  });
});

describe("assignedUserIds", () => {
  it("active な担当のみ返す", () => {
    expect(assignedUserIds("s-x", assignments)).toEqual(["u-a"]);
  });
});

describe("AI入力ガード（リスク#1/#2/#5）", () => {
  const consents: Consent[] = [
    { id: "c1", userId: "u-a", scope: "ai_use", granted: true, version: "v1" },
    { id: "c2", userId: "u-b", scope: "ai_use", granted: false, version: "v1" },
  ];
  it("ai_use 同意が無ければ AI 入力に使えない", () => {
    expect(aiInputAllowed(consents, "u-a")).toBe(true);
    expect(aiInputAllowed(consents, "u-b")).toBe(false);
  });
  it("AI入力は共有済みの記録のみ（本人メモは構造上含まない）", () => {
    const records = [
      { id: "r1", sharedWithStaff: true },
      { id: "r2", sharedWithStaff: false },
    ];
    expect(buildAiInputRefs(records).map((r) => r.id)).toEqual(["r1"]);
  });
});
