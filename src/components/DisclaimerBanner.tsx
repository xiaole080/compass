import { DISCLAIMER } from "../ethics";

// 全画面に常設する免責表示（CLAUDE.md §2-1 / SPEC §8）。
export default function DisclaimerBanner() {
  return (
    <footer
      className="sticky bottom-0 border-t border-amber-200 bg-amber-50 px-6 py-3 text-center text-sm text-amber-900"
      role="note"
      aria-label="利用上の注意"
    >
      {DISCLAIMER}
    </footer>
  );
}
