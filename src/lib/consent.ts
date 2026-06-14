import type { Consent, ConsentScope } from "./types";
import { hasConsent } from "./authz";

// 同意は「収集・保管・AI利用」を分離して取得する（リスク#1 / §5）。
export const CONSENT_SCOPES: ConsentScope[] = ["collect", "store", "ai_use"];

export const SCOPE_META: Record<
  ConsentScope,
  { title: string; description: string; requiredToUse: boolean }
> = {
  collect: {
    title: "情報の収集",
    description:
      "体調セルフチェックやタスクの記録など、就労支援に必要な情報を記録します。",
    requiredToUse: true,
  },
  store: {
    title: "情報の保管",
    description:
      "記録を安全に保管し、後から自分や担当支援員が振り返れるようにします。",
    requiredToUse: true,
  },
  ai_use: {
    title: "AIによる観点提示への利用（任意）",
    description:
      "共有した記録をもとに、支援員との対話のための『気づきの観点』をAIが提示します。診断や決定はしません。いつでも撤回できます。",
    requiredToUse: false,
  },
};

/** アプリ利用に最低限必要な同意（収集・保管）が揃っているか。 */
export function canUseApp(consents: Consent[], userId: string): boolean {
  return (
    hasConsent(consents, userId, "collect") &&
    hasConsent(consents, userId, "store")
  );
}

/** まだ判断していない（同意/拒否の記録が無い）スコープ。初回フロー判定用。 */
export function pendingScopes(
  consents: Consent[],
  userId: string,
): ConsentScope[] {
  const recorded = new Set(
    consents.filter((c) => c.userId === userId).map((c) => c.scope),
  );
  return CONSENT_SCOPES.filter((s) => !recorded.has(s));
}
