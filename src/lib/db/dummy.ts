// ダミーデータ（§8: デモは必ずダミー）。すべて架空・仮名。supabase/seed.sql に対応。
// Phase 1a のローカル雛形用。実データは入れない。

import type {
  Assignment,
  Consent,
  Goal,
  PrivateNote,
  Profile,
  Task,
} from "../types";

export const profiles: Profile[] = [
  { id: "u-a", authUserId: "auth-a", role: "user", displayName: "利用者A" },
  { id: "u-b", authUserId: "auth-b", role: "user", displayName: "利用者B" },
  { id: "s-x", authUserId: "auth-x", role: "staff", displayName: "支援員X" },
  { id: "adm", authUserId: "auth-adm", role: "admin", displayName: "管理者" },
];

export const profileById: Record<string, Profile> = Object.fromEntries(
  profiles.map((p) => [p.id, p]),
);

// 支援員X は 利用者A のみ担当（利用者B は担当外＝Xから見えない）。
export const assignments: Assignment[] = [
  { id: "as-1", userId: "u-a", staffId: "s-x", active: true },
];

// 利用者A: collect/store 同意済、ai_use 未同意。利用者B: 未同意（同意フロー誘導の確認用）。
export const consents: Consent[] = [
  { id: "c-1", userId: "u-a", scope: "collect", granted: true, version: "v1" },
  { id: "c-2", userId: "u-a", scope: "store", granted: true, version: "v1" },
  { id: "c-3", userId: "u-a", scope: "ai_use", granted: false, version: "v1" },
];

export const goals: Goal[] = [
  {
    id: "g-1",
    userId: "u-a",
    title: "PC事務職への就職",
    createdBy: "s-x",
    status: "active",
  },
];

export const tasks: Task[] = [
  {
    id: "t-1",
    goalId: "g-1",
    userId: "u-a",
    category: "health",
    title: "毎朝の体調セルフチェックを記録",
    createdBy: "s-x",
    order: 1,
  },
  {
    id: "t-2",
    goalId: "g-1",
    userId: "u-a",
    category: "self_understanding",
    title: "得意・苦手を週1で言語化",
    createdBy: "s-x",
    order: 2,
  },
  {
    id: "t-3",
    goalId: "g-1",
    userId: "u-a",
    category: "skill",
    title: "タッチタイピング練習",
    createdBy: "s-x",
    order: 3,
  },
];

// 本人専用メモ（支援員・AIから不可視であることの確認用）。
export const privateNotes: PrivateNote[] = [
  {
    id: "pn-1",
    userId: "u-a",
    body: "（本人だけのメモ。支援員には見えない欄）",
    createdAt: "2026-06-01T00:00:00Z",
  },
];
