// アプリ層の認可ヘルパ。supabase/migrations/0002_rls.sql の RLS 意図を写したもの。
// 認可の「正」は DB の RLS。ここはフロント/サーバ双方で同じ判断をするための単一実装で、
// 「フロントの出し分けだけ」にならないよう必ずサーバ側でも本ヘルパを通す（リスク#3）。

import type { Assignment, Consent, ConsentScope, Profile, Role } from "./types";

export interface Viewer {
  id: string;
  role: Role;
}

/** staff が target 利用者の担当か（active な assignment があるか）。 */
export function isStaffOf(
  staffId: string,
  targetUserId: string,
  assignments: Assignment[],
): boolean {
  return assignments.some(
    (a) => a.active && a.staffId === staffId && a.userId === targetUserId,
  );
}

/**
 * 目標・タスク・完了状況・共有済み記録など「ケアデータ」を閲覧できるか。
 * 利用者は自分のみ / 支援員は担当のみ / admin はケアデータを閲覧しない（紐付け管理のみ）。
 */
export function canViewUserData(
  viewer: Viewer,
  targetUserId: string,
  assignments: Assignment[],
): boolean {
  if (viewer.role === "user") return viewer.id === targetUserId;
  if (viewer.role === "staff")
    return isStaffOf(viewer.id, targetUserId, assignments);
  return false; // admin はケアデータ非対象
}

/** 本人メモは本人だけ。支援員・AI・admin からは一切不可視（リスク#5）。 */
export function canViewPrivateNote(
  viewer: Viewer,
  targetUserId: string,
): boolean {
  return viewer.role === "user" && viewer.id === targetUserId;
}

/** check_ins / departure_report のように共有フラグを持つ記録の可視判定。 */
export function canViewSharedRecord(
  viewer: Viewer,
  record: { userId: string; sharedWithStaff: boolean },
  assignments: Assignment[],
): boolean {
  if (viewer.role === "user") return viewer.id === record.userId;
  if (viewer.role === "staff")
    return (
      record.sharedWithStaff &&
      isStaffOf(viewer.id, record.userId, assignments)
    );
  return false;
}

/** 担当利用者の一覧（支援員のみ）。 */
export function assignedUserIds(
  staffId: string,
  assignments: Assignment[],
): string[] {
  return assignments
    .filter((a) => a.active && a.staffId === staffId)
    .map((a) => a.userId);
}

/** 指定スコープの同意があるか。 */
export function hasConsent(
  consents: Consent[],
  userId: string,
  scope: ConsentScope,
): boolean {
  return consents.some(
    (c) => c.userId === userId && c.scope === scope && c.granted,
  );
}

/**
 * AI観点生成の入力に使ってよいか（ai_use 同意が必須・リスク#1/#2）。
 * 同意が無ければ AI 入力に一切含めない。
 */
export function aiInputAllowed(consents: Consent[], userId: string): boolean {
  return hasConsent(consents, userId, "ai_use");
}

/**
 * AI入力データの組み立て。本人専用メモは構造上含めない（リスク#5・§6）。
 * 渡された records から sharedWithStaff=false を除外し、private_notes は受け取らない設計。
 */
export function buildAiInputRefs<T extends { sharedWithStaff: boolean }>(
  records: T[],
): T[] {
  return records.filter((r) => r.sharedWithStaff);
}

/** ロール別の既定ランディング先。 */
export function landingPathFor(role: Role): string {
  switch (role) {
    case "staff":
      return "/users";
    case "admin":
      return "/admin";
    default:
      return "/home";
  }
}

export function isProfileVisible(
  viewer: Viewer,
  target: Profile,
  assignments: Assignment[],
): boolean {
  if (viewer.id === target.id) return true;
  if (viewer.role === "staff")
    return isStaffOf(viewer.id, target.id, assignments);
  return false;
}
