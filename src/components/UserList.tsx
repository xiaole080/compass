import type { User } from "../types";

interface Props {
  users: User[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

// S1. 利用者ダッシュボード（合成利用者から1人選ぶ）。SPEC §8。
export default function UserList({ users, selectedId, onSelect }: Props) {
  return (
    <nav aria-label="利用者一覧" className="space-y-2">
      <h2 className="px-1 text-sm font-semibold text-slate-500">利用者</h2>
      <ul className="space-y-1">
        {users.map((u) => {
          const active = u.id === selectedId;
          return (
            <li key={u.id}>
              <button
                type="button"
                onClick={() => onSelect(u.id)}
                aria-current={active ? "true" : undefined}
                className={[
                  "w-full rounded-md border px-3 py-2 text-left text-sm transition",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-teal",
                  active
                    ? "border-compass-teal bg-teal-50 font-semibold text-compass-teal"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
                ].join(" ")}
              >
                <span className="block">{u.alias}</span>
                <span className="mt-0.5 block text-xs font-normal text-slate-500">
                  直近の体調：{u.conditionBand}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
