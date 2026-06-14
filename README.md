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
| テスト（単一ファイル） | `npm test -- src/data/data.test.ts` |
| テスト（名前で絞る） | `npm test -- -t "id が一意"` |
| テスト（ウォッチ） | `npm run test:watch` |

## 技術スタック

Vite + React + TypeScript（strict）+ Tailwind CSS。バックエンド・認証・DB は無し。
テストランナーは Vitest。

## 進め方

SPEC §10 のフェーズ順（Phase 0→4）。現在は **Phase 0（土台）** が完了。
