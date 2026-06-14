import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/session";
import { landingPathFor } from "@/lib/authz";
import { canUseApp } from "@/lib/consent";
import { getConsents } from "@/lib/auth/mockConsentStore";

// ルート: 未ログイン→/login、ログイン済→役割別ランディング（利用者は同意未了なら同意へ）。
export default function Index() {
  const profile = getSessionProfile();
  if (!profile) redirect("/login");
  if (profile.role === "user" && !canUseApp(getConsents(profile.id), profile.id)) {
    redirect("/consent");
  }
  redirect(landingPathFor(profile.role));
}
