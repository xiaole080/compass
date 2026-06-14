import { cookies } from "next/headers";
import type { Profile } from "../types";
import { profileById } from "../db/dummy";

// モック認証（Phase 1a）。実認証は Supabase Auth に差し替える。
// セッションは cookie に profile id を持つだけの最小実装。実トークン検証は行わない。
const COOKIE = "compass_pid";

/** 現在のセッションのプロフィール（未ログインなら null）。 */
export function getSessionProfile(): Profile | null {
  const pid = cookies().get(COOKIE)?.value;
  if (!pid) return null;
  return profileById[pid] ?? null;
}

export const SESSION_COOKIE = COOKIE;
