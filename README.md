# Compass（仮称）

就労移行支援向け **適職マッチング支援ツール** の初期 MVP（フロントのみ・合成データ）。

> **データはすべて合成（synthetic）・仮名です。** 実在の個人情報は一切含みません。
> AIは候補と理由を提示するだけで、**最終判断は支援員と本人**が行います。

- 何を作るか: [`SPEC.md`](./SPEC.md)
- どう作るか／絶対ルール: [`CLAUDE.md`](./CLAUDE.md)（**最初に読むこと**）

## 必要環境

- Node.js 20+ / npm

## セットアップと起動

```bash
npm install
npm run dev        # 開発サーバ（既定 http://localhost:5173）
```

## よく使うコマンド

| 目的 | コマンド |
|------|----------|
| 開発サーバ | `npm run dev` |
| 本番ビルド | `npm run build` |
| 型チェック | `npm run typecheck` |
| Lint | `npm run lint` |
| テスト（全件） | `npm test` |
| テスト（単一ファイル） | `npm test -- src/matching/match.test.ts` |
| テスト（名前で絞る） | `npm test -- -t "U001 × J001"` |
| テスト（ウォッチ） | `npm run test:watch` |

## 技術スタック

Vite + React + TypeScript（strict）+ Tailwind CSS。バックエンド・認証・DB は無し。
テストランナーは Vitest。

## 画面の流れ（MVP）

1. 左の一覧から**利用者を選ぶ**（S1）。
2. その利用者の**上位3件の適職候補**が表示される（S2）。各カードは
   **適合度の目安（バンド主・数値は補助）／なぜ合うか（根拠）／次の一手（スキルパス）／
   働き方フィット／対話のきっかけ（AI下書き・要確認）** で構成。
3. 全画面に「AIは候補と理由の提示のみ。最終判断は支援員と本人。」を常設。

## ディレクトリ構成

```
src/
  types.ts          ドメイン型（SPEC §5）
  ethics.ts         倫理ガードレールの共有定数（免責文・禁止語）
  data/             合成データ（skills/users/jobs）+ 整合性テスト
  matching/         説明可能なスコアリング（純粋関数）+ weights.ts + display.ts
  llm/              LlmClient 型 + 決定論的 MockLlmClient
  components/       UI（UserList / MatchResults / MatchCard / StaffPromptBlock / DisclaimerBanner）
  App.tsx
```

## 設計の要点（詳細は CLAUDE.md / SPEC.md）

- **説明可能**：すべての候補に根拠（reasons）と次の一手（skillGaps）が付く。ブラックボックスなし。
- **断定しない**：スコアは「この職務との適合度の目安」。低い側は必ず「要相談」。
- **人が最終判断**：AI生成文は「下書き・要確認」タグ＋編集／非表示つき。自動決定なし。
- **マッチングは UI から分離**：`/src/matching` の純粋関数＋ユニットテストで検証。
- **LLM はインターフェース越し**：既定は `MockLlmClient`（オフライン・API不要）。

## 進め方

SPEC §10 のフェーズ順（Phase 0→4）は **すべて完了（MVP）**。
将来拡張（O*NET コサイン類似度／実績較正／job tag 連携 等）は SPEC §14。
