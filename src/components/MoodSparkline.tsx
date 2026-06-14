import { toPolyline, type Point } from "@/lib/timeseries";

// 体調の移り変わりを描く軽量SVG（依存追加なし）。成績表ではなく折れ線で「変化」を見せる。
export default function MoodSparkline({ points }: { points: Point[] }) {
  const W = 280;
  const H = 80;
  const line = toPolyline(points, { width: W, height: H, min: 1, max: 5 });

  if (points.length === 0) {
    return (
      <p className="text-sm text-slate-400">記録がたまると、ここに変化が表示されます。</p>
    );
  }

  const label = `体調の記録 ${points.length} 件（1〜5）の移り変わり`;

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height={H}
        role="img"
        aria-label={label}
        className="overflow-visible"
      >
        {/* 中央(3)の目安線 */}
        <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="#e2e8f0" strokeWidth="1" />
        <polyline
          points={line}
          fill="none"
          stroke="#0f766e"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map((p, i) => {
          const coords = toPolyline([p], { width: 0, height: H, min: 1, max: 5 });
          const y = coords.split(",")[1];
          const x = points.length === 1 ? 0 : (i / (points.length - 1)) * W;
          return <circle key={p.date} cx={x} cy={y} r="3" fill="#0f766e" />;
        })}
      </svg>
      <figcaption className="mt-1 text-xs text-slate-400">
        {points[0].date} 〜 {points[points.length - 1].date}
      </figcaption>
    </figure>
  );
}
