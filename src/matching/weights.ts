// マッチングの重み・閾値。調整可能な定数として一箇所に集約（SPEC §6）。
// ここを変えるとスコアの出方が変わる。意味づけはコメントに残す。

export const WEIGHTS = {
  // fitScore = 100 * (skill*skillFit + workStyle*workStyleFit) * stabilityFactor * conditionFactor
  // skill + workStyle = 1 にしておくと素点が 0..100 に収まる。
  skill: 0.7,
  workStyle: 0.3,

  // stabilityFactor = floor + (1 - floor) * attendanceStability（0.9..1.0 の軽い係数）
  stabilityFloor: 0.9,

  // バンド化の閾値（>= で判定）
  bandHighMin: 75,
  bandMidMin: 50,

  // 体調バンド × 職務の締切プレッシャー による係数（要配慮ほど高締切で減点）
  // 1.0 = 影響なし。低いほど減点。
  condition: {
    安定: { low: 1.0, mid: 1.0, high: 1.0 },
    波あり: { low: 1.0, mid: 1.0, high: 0.9 },
    要配慮: { low: 1.0, mid: 0.95, high: 0.8 },
  },
} as const;
