// 同意のモック保管（プロセス内メモリ）。実保管は Supabase の consents テーブル。
// Phase 1a の雛形が同意フローを end-to-end で示せるよう、最小の可変ストアを持つ。

import type { Consent, ConsentScope } from "../types";
import { consents as seedConsents } from "../db/dummy";

const store: Consent[] = [...seedConsents];
let seq = store.length;

export function getConsents(userId: string): Consent[] {
  return store.filter((c) => c.userId === userId);
}

export function allConsents(): Consent[] {
  return [...store];
}

/** 同意/拒否を記録（同一 user×scope×version は上書き）。 */
export function recordConsent(
  userId: string,
  scope: ConsentScope,
  granted: boolean,
  version = "v1",
): void {
  const existing = store.find(
    (c) => c.userId === userId && c.scope === scope && c.version === version,
  );
  if (existing) {
    existing.granted = granted;
    return;
  }
  seq += 1;
  store.push({ id: `c-${seq}`, userId, scope, granted, version });
}
