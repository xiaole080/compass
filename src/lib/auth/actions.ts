"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { profileById } from "../db/dummy";
import { recordConsent } from "./mockConsentStore";
import { landingPathFor } from "../authz";
import { canUseApp } from "../consent";
import { getConsents } from "./mockConsentStore";
import type { ConsentScope } from "../types";
import { SESSION_COOKIE } from "./session";

// 開発用ログイン（モック）。実認証は Supabase Auth。
export async function loginAs(pid: string): Promise<void> {
  const profile = profileById[pid];
  if (!profile) redirect("/login");
  cookies().set(SESSION_COOKIE, pid, { httpOnly: true, sameSite: "lax", path: "/" });
  // 利用者は同意未了なら同意フローへ。それ以外は役割別ランディングへ。
  if (profile.role === "user" && !canUseApp(getConsents(pid), pid)) {
    redirect("/consent");
  }
  redirect(landingPathFor(profile.role));
}

export async function logout(): Promise<void> {
  cookies().delete(SESSION_COOKIE);
  redirect("/login");
}

// 同意フローの記録（収集・保管・AI利用を分離して保存・リスク#1）。
export async function submitConsent(formData: FormData): Promise<void> {
  const pid = cookies().get(SESSION_COOKIE)?.value;
  if (!pid) redirect("/login");
  const scopes: ConsentScope[] = ["collect", "store", "ai_use"];
  for (const scope of scopes) {
    recordConsent(pid, scope, formData.get(scope) === "on");
  }
  if (!canUseApp(getConsents(pid!), pid!)) {
    // 収集・保管に同意しないと利用不可。同意フローに留める。
    redirect("/consent?incomplete=1");
  }
  redirect("/home");
}
