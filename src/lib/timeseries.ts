import type { CheckIn } from "./types";

// 時系列の組み立て（Phase 2a）。依存追加せず、SVG用の座標を純粋関数で計算する。
// 「成績」ではなく「移り変わり」を見るための補助。

export interface Point {
  date: string;
  value: number;
}

/** check_ins を日付順の (date, moodScore) 点列に。 */
export function moodPoints(checkIns: CheckIn[]): Point[] {
  return [...checkIns]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((c) => ({ date: c.date, value: c.moodScore }));
}

export interface PolylineOpts {
  width: number;
  height: number;
  min?: number;
  max?: number;
}

/**
 * 点列を SVG polyline 用の "x,y x,y ..." 文字列に変換。
 * 値域は既定 1..5（mood）。点が1つなら左端に1点。
 */
export function toPolyline(points: Point[], opts: PolylineOpts): string {
  const { width, height, min = 1, max = 5 } = opts;
  const n = points.length;
  if (n === 0) return "";
  const span = max - min || 1;
  return points
    .map((p, i) => {
      const x = n === 1 ? 0 : (i / (n - 1)) * width;
      const clamped = Math.max(min, Math.min(max, p.value));
      const y = height - ((clamped - min) / span) * height;
      return `${round(x)},${round(y)}`;
    })
    .join(" ");
}

const round = (n: number) => Math.round(n * 10) / 10;

/** 直近の傾向を断定せず穏やかに言語化（リスク#4：責めない）。 */
export function gentleTrend(points: Point[]): string {
  if (points.length < 2) return "記録が増えると移り変わりが見えてきます。";
  const first = points[0].value;
  const last = points[points.length - 1].value;
  if (last > first) return "このところ上向きの記録が見られます。";
  if (last < first) return "波がある時期かもしれません。無理のない範囲で大丈夫です。";
  return "落ち着いた状態が続いています。";
}
