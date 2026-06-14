# Compass — 就労支援プラットフォーム（MVP / 合成データ）

就労移行支援の現場で、**利用者が目標に向けたタスク・体調・気づきを記録**し、
**支援員がそれを安全に把握して対話に活かす**ためのプラットフォーム。
判断を機械に代替させず、AIは「観点の提示」までに留める。

> **データはすべて合成・仮名です。** 実在の個人情報は扱いません。
> 仕様の正は [`design-risk-checklist.md`](./design-risk-checklist.md)（第1部=リスク／第2部=実装仕様）。
> 絶対ルールは [`CLAUDE.md`](./CLAUDE.md)（**最初に読むこと**）。

## 現在地

**Phase 1a（土台）をローカル雛形として実装** — 認証・ロール・同意フロー・データモデル＋RLS。
実 Supabase 接続は未配線（`supabase/README.md` 参照）。以降は §9 のフェーズ順。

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

## 画面（Phase 1a）

- `/login` … 開発用モックログイン（利用者A/B・支援員X・管理者）
- `/consent` … 同意フロー（収集・保管・AI利用を**分離**取得）
- `/home`（User-app）… 目標→タスク表示の土台。完了率を成績化しない（リスク#4）
- `/users`（Staff-app）… **担当利用者のみ**表示（リスク#3）
- `/admin` … 紐付け・アカウント管理（ケアデータは見ない）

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
