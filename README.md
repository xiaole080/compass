# Compass — 就労支援プラットフォーム（MVP / 合成データ）

就労移行支援の現場で、**利用者が目標に向けたタスク・体調・気づきを記録**し、
**支援員がそれを安全に把握して対話に活かす**ためのプラットフォーム。
判断を機械に代替させず、AIは「観点の提示」までに留める。

> **データはすべて合成・仮名です。** 実在の個人情報は扱いません。
> 仕様の正は [`design-risk-checklist.md`](./design-risk-checklist.md)（第1部=リスク／第2部=実装仕様）。
> 絶対ルールは [`CLAUDE.md`](./CLAUDE.md)（**最初に読むこと**）。

## 現在地

**§9 の全フェーズ（1a→1b→1c→2a→2b）をローカル雛形として実装済み。**
実 Supabase 接続は未配線（`supabase/README.md` 参照）— モック認証・ダミーデータで end-to-end 動作。

- 1a 認証・ロール・同意フロー・データモデル＋RLS
- 1b 目標→タスクの更新（利用者）／タスク設計（支援員）／本人専用メモ
- 1c 出席・退所セルフチェック／退所報告（共有可否は本人選択）
- 2a 体調・取り組みの時系列（依存追加なしの軽量SVG）
- 2b AI観点提示（同意済み・共有データのみ／観点＋根拠参照＋固定免責）

## 技術スタック

| 層 | 採用 |
|---|---|
| フロント | Next.js (App Router) + TypeScript |
| UI | Tailwind CSS |
| バックエンド/DB（想定） | Supabase（PostgreSQL + Auth + **RLS**） |
| テスト | Vitest |

> 認可の正は **DBレベルの RLS**（`supabase/migrations/0002_rls.sql`）。
> アプリ層の `src/lib/authz.ts` はその意図を写した実装で、フロント/サーバ双方で同じ判断に使う。

## セットアップ

```bash
npm install
npm run dev        # http://localhost:3000
```

Phase 1a は**モック認証・ダミーデータ**で動くため `.env` 不要。
実 Supabase に繋ぐ手順は [`supabase/README.md`](./supabase/README.md)。

## コマンド

| 目的 | コマンド |
|------|----------|
| 開発サーバ | `npm run dev` |
| 本番ビルド | `npm run build` |
| 型チェック | `npm run typecheck` |
| Lint | `npm run lint` |
| テスト（全件） | `npm test` |
| テスト（単一ファイル） | `npm test -- src/lib/authz.test.ts` |
| テスト（名前で絞る） | `npm test -- -t "本人のみ"` |

## 画面

User-app: `/home`（目標→タスク更新）・`/checkin`（セルフチェック）・`/report`（退所報告）・
`/timeline`（変化のふりかえり）・`/notes`（本人専用メモ）
Staff-app: `/users`（担当のみ）・`/users/[id]`（タスク設計・共有記録・AI観点）
共通: `/login`（モック）・`/consent`（同意分離取得）・`/admin`

> デモ確認：`支援員X` でログイン → `/users/u-a` は閲覧可、担当外の `/users/u-b` は **404**。
> AI観点は本人が `ai_use` に同意した場合のみ動作（既定の利用者Aは未同意でゲート表示）。

## ディレクトリ構成

```
src/
  app/              App Router。(user)/(staff) のroute分割 + login/consent/admin
  components/       AppHeader / DisclaimerNote
  lib/
    types.ts        DB行のTS型（schema に対応）
    ethics.ts       倫理の共有定数（人間が最終判断・AI免責・禁止表現）
    authz.ts        認可ヘルパ（RLSの意図を写す）+ テスト
    consent.ts      同意スコープのロジック + テスト
    auth/           モック認証/セッション/同意ストア + server actions
    db/dummy.ts     ダミーデータ（架空）
supabase/
  migrations/       0001_schema.sql / 0002_rls.sql（権限の核心）
  seed.sql          ダミーデータ
docs/archive/       旧・適職マッチングMVPの仕様（参考）
```

## 設計の要点（詳細は CLAUDE.md / design-risk-checklist.md）

- **要配慮個人情報の最小化＋同意分離**：収集・保管・AI利用を分けて同意。未同意は収集・AI利用しない。
- **認可はDBレベル（RLS）が正**：利用者は自分のみ／支援員は担当のみ／本人メモは支援員不可視。
- **AIは観点提示まで**：結論・診断・支援方針の指示は出さない。根拠参照と免責を必須に。
- **追い詰めない見せ方**：完了率を成績化せず「変化・プロセス」を主役に。
- **実データを出さない**：`.env`・実データは `.gitignore`、デモはダミーのみ、リポジトリは Private 想定。
