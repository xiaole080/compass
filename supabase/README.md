# supabase/ — DB スキーマと RLS（権限の核心）

Phase 1a ではローカル雛形（モック認証・ダミーデータ）で動くため、実 Supabase は不要です。
ただし**認可の正は DB レベルの RLS**（design-risk-checklist.md リスク#3 / §8）。
ここの SQL が「あるべき権限」の単一の真実で、アプリ層の `src/lib/authz.ts` はその意図を写したものです。

## ファイル

- `migrations/0001_schema.sql` — テーブル定義（§4）
- `migrations/0002_rls.sql` — RLS 有効化とポリシー（自分/担当のみ・本人メモは支援員不可視）
- `seed.sql` — 架空のダミーデータ（デモ用）

## 実 Supabase に接続するとき（あなたの作業）

1. Supabase プロジェクトを作成し、`.env`（`.env.example` 参照）に URL/キーを設定。
2. `supabase db push` もしくは SQL エディタで `0001` → `0002` を順に適用。
3. `auth.users` を作成し、`profiles.auth_user_id` と対応づける。
4. 受け入れ基準（§10）の **RLS分離テスト**（利用者は他人の行に一切アクセス不可）を
   pgTAP もしくは各ロールの JWT を使った統合テストで証明する。

> Phase 1a の `npm test` はアプリ層の認可ロジック（`authz`/`consent`）を検証します。
> DBレベルの RLS 検証は接続後にここで行ってください。
