import Link from "next/link";
import { getSessionProfile } from "@/lib/auth/session";
import { assignments, profileById } from "@/lib/db/dummy";
import { assignedUserIds } from "@/lib/authz";

// Staff-app 利用者一覧。担当利用者のみ（assignments で絞り込み、RLS で二重保証）。
// 担当外の利用者は一切現れない（リスク#3 / §10）。
export default function StaffUsersPage() {
  const profile = getSessionProfile()!;
  const ids = assignedUserIds(profile.id, assignments);
  const myUsers = ids.map((id) => profileById[id]).filter(Boolean);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-slate-900">担当利用者</h1>
        <p className="mt-1 text-sm text-slate-500">
          表示されるのは担当する利用者のみです（{myUsers.length} 名）。
        </p>
      </div>

      <ul className="space-y-2">
        {myUsers.map((u) => (
          <li key={u.id}>
            <Link
              href={`/users/${u.id}`}
              className="block rounded-lg border border-slate-200 bg-white px-4 py-3 hover:border-compass-teal focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-teal"
            >
              <span className="text-sm font-semibold text-slate-800">
                {u.displayName}
              </span>
              <p className="mt-0.5 text-xs text-slate-400">
                目標・タスク設計、共有記録の時系列、AI観点へ。本人専用メモは表示されません。
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
