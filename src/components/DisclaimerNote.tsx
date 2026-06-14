import { HUMAN_DECIDES } from "@/lib/ethics";

// 全画面に常設する「人間が最終判断」の表示（リスク#2 / §6）。
export default function DisclaimerNote() {
  return (
    <footer
      className="sticky bottom-0 border-t border-amber-200 bg-amber-50 px-6 py-3 text-center text-sm text-amber-900"
      role="note"
      aria-label="利用上の注意"
    >
      {HUMAN_DECIDES}
    </footer>
  );
}
