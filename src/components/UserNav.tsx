import Link from "next/link";

const ITEMS = [
  { href: "/home", label: "ホーム" },
  { href: "/checkin", label: "セルフチェック" },
  { href: "/report", label: "退所報告" },
  { href: "/timeline", label: "変化のふりかえり" },
  { href: "/notes", label: "自分のメモ" },
];

// User-app のナビ。各リンク先は本人のみがアクセス可（layout でロール検証）。
export default function UserNav() {
  return (
    <nav
      aria-label="メニュー"
      className="flex flex-wrap gap-1 border-b border-slate-200 bg-white px-4 py-2"
    >
      {ITEMS.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          className="rounded px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 hover:text-compass-teal focus:outline-none focus-visible:ring-2 focus-visible:ring-compass-teal"
        >
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
