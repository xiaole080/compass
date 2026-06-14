# SPEC.md — Compass（仮称）初期MVP

就労移行支援向け 適職マッチング支援ツールの **初期 MVP**。
**前提・絶対ルールは `CLAUDE.md` を先に読むこと。** 本書は「何を作るか」。

---

## 0. 一行サマリ

> 施設がすでに持つ記録（＝MVPでは合成データ）から、利用者ごとに **職務単位の適職候補＋スキルパス＋働き方フィット** を、**根拠つき・人が最終判断する**形で支援員に提示する、フロントのみの Web アプリ。

---

## 1. 背景・課題（なぜ作るか）

現場の「向いているか」の判断が、客観的な物差しではなく経験・年齢・経歴・印象に依存しがちで、本来届いたかもしれない人にも「ITは諦めて事務を」と選択肢を狭めてしまう場面がある。
MVP は、**説明可能で・人が最終判断する**マッチングの"物差し"を、合成データ上で end-to-end に成立させ、現場で回るかを確かめるための最小実装。

（注：実運用での実績データ＝就職・定着ラベルによる較正は将来。MVPは合成データで「形」を示す）

---

## 2. ゴール（MVPの成果）

1. **end-to-end が動く**：支援員が利用者を選ぶ → 上位の職務候補が「適合度の目安＋なぜ合うか＋スキルギャップ＋働き方フィット＋対話のきっかけ」つきで出る。
2. **完全に説明可能**：すべてのスコアに根拠（どの特徴が効いたか）を表示できる。ブラックボックスなし。
3. **Human-in-the-loop UX**：目安フレーミング、AI下書きの確認、自動決定なし（`CLAUDE.md` §2）。
4. **ローカル＋合成データで完結**：実在の個人情報ゼロ、`npm run dev` で動く。

## 3. 非ゴール（MVPでやらないこと）

- 実在の個人情報の取り扱い（→ 合成データのみ）
- 認証・マルチテナント・バックエンド・DB
- 実機械学習の学習／実績ラベルによる較正（→ 将来。インターフェースだけ用意）
- 実際の求人DB・厚労省 job tag との連携（→ 将来。ローカルの職務定義で代替）
- **個別支援計画の生成（永久に非対象。"やらない"こと自体が価値）**
- 本番デプロイ、モバイルネイティブ

---

## 4. ユーザーとロール

- **支援員（主ユーザー）**：このツールを操作する。
- **利用者**：支援員と**同じ画面を一緒に見る**前提（対話の道具）。MVPは支援員が操作。

### ユーザーストーリー
- 支援員として、担当利用者を選ぶと、職務単位の適職候補が根拠つきで見たい（見立ての裏付けが欲しいから）。
- 支援員として、各候補の「足りないスキル＝次の一手」を見たい（"こう伸ばせば届く"と本人に示したいから）。
- 支援員として、AIが出す根拠文を**確認・編集**したい（もっともらしい誤りをそのまま使いたくないから）。
- 利用者として、「向いていない」ではなく「ここも、こう届く」を一緒に見たい（選択肢を広げたいから）。

---

## 5. データモデル（合成・TypeScript）

`/src/types.ts` にこの形で定義する。すべて仮名・合成。

```ts
export type SkillCategory = "IT" | "事務" | "対人" | "作業";

export interface Skill {
  id: string;            // "s_html"
  name: string;          // "HTML/CSS"
  category: SkillCategory;
}

export type Level = 0 | 1 | 2 | 3; // 0:未経験 1:入門 2:実務基礎 3:実務

export interface WorkStylePrefs {
  remote: boolean;          // 在宅希望
  shortHours: boolean;      // 時短希望
  lowDeadline: boolean;     // 締切プレッシャーは低い方がよい
}

export interface User {            // 利用者（仮名・合成）
  id: string;                      // "U001"
  alias: string;                   // "利用者A"
  skills: Record<string, Level>;   // skillId -> 到達度
  attendanceStability: number;     // 0.0–1.0 出席/通所の安定性
  workStyle: WorkStylePrefs;       // 希望する働き方
  accommodations: string[];        // 必要な配慮（自由記述・合成）
  // 体調は粗いバンドのみ（最小化）。数値の健康データは持たない。
  conditionBand: "安定" | "波あり" | "要配慮";
  aptitudeSummary: string;         // 既存の適性検定の要約（合成・参考の一つ）
  interviewNote: string;           // 面談メモ（自由記述・合成）→ LLMで特徴抽出の対象
}

export interface Job {             // 職務（合成）
  id: string;                      // "J001"
  title: string;                   // "QA・テスター"
  category: SkillCategory;
  jobTagId: string | null;         // 将来: 厚労省 job tag 参照（MVPはnull可）
  requiredSkills: Record<string, Level>;   // skillId -> 必要到達度
  workStyle: {                     // 職務側の働き方条件
    remoteOk: boolean;
    shortHoursOk: boolean;
    deadlinePressure: "low" | "mid" | "high";
  };
  partnerHasOpenings: boolean;     // 提携先に求人があるか（合成）
}

export interface SkillGap {        // = スキルパスの一歩
  skillId: string;
  current: Level;
  target: Level;
  stepLabel: string;               // "到達" | "あと1段階" | "あと2段階"
}

export type FitBand = "高い" | "中程度" | "要相談"; // ← 低い側は必ず "要相談"

export interface MatchResult {
  jobId: string;
  fitScore: number;                // 0–100（内部値）
  fitBand: FitBand;                // 表示は基本こちら（"目安"として）
  reasons: string[];               // なぜ合うか（説明可能・必須）
  skillGaps: SkillGap[];           // 足りない分 = 次の一手
  workStyleFit: string[];          // 合致した働き方条件
  staffPrompt: string;             // 支援員向け「対話のきっかけ」(LLM下書き・要確認)
}
```

---

## 6. マッチングロジック（説明可能・MVP）

`/src/matching/` に**純粋関数**で実装し、合成データでユニットテスト。重みは定数として外出し（`weights.ts`）。

### スコア構成（例。重みは調整可能な定数に）
- `skillFit`：ユーザー到達度と職務必要到達度の重み付き一致度（0–1）。
  - 必要スキルごとに `min(user, required)/required` を平均。**過剰スキルは加点しすぎない**（cap）。
- `workStyleFit`：在宅／時短／締切耐性の一致（0–1）。
  - 例：`user.workStyle.lowDeadline && job.deadlinePressure==="high"` → 減点。
- `stabilityFactor`：`attendanceStability` を軽い係数として反映（0.9–1.0 程度）。
- `conditionConsideration`：`conditionBand==="要配慮"` かつ職務が `deadlinePressure==="high"` 等で減点。
- `fitScore = round(100 * (w1*skillFit + w2*workStyleFit) * stabilityFactor)`（要 `conditionConsideration`）。

### バンド化（表示用・断定しない）
- `>= 75` → `"高い"`、`>= 50` → `"中程度"`、`< 50` → `"要相談"`。
- **表示は「この職務との適合度の目安」。** 数値は二次的に出してよいが、人を主語にした断定はしない（`CLAUDE.md` §2）。

### reasons（必須・説明可能）
- スコアに効いた上位要因を人間可読にして列挙。
  例：「IT講座のテスト設計課題で高評価」「手順の正確さ・注意の持続が安定」「在宅・時短の求人が提携先にある」。
- **理由を出せない推薦は出さない。**

### skillGaps（= スキルパス）
- 職務の必要スキルのうち `user < required` のものを、`{current, target, stepLabel}` で出す。
  差1→"あと1段階"、差2以上→"あと2段階"、満たす→"到達"。

### 将来フック（MVPでは作らないが設計を妨げない）
- 特徴ベクトル × O*NET ベクトルの**コサイン類似度**への差し替え（らくの卒研手法）。
- 実績ラベル（内定／定着）による**較正**（`calibrate(matchFn, outcomes)` の口だけ用意）。

---

## 7. LLM 連携（インターフェース越し・MVPはモック）

`/src/llm/` に型と Mock を置く。**MVPの既定は `MockLlmClient`（決定論的・オフライン・API不要・PIIを外に出さない）。**

```ts
export interface LlmClient {
  // 面談メモ等の自由記述 → 構造化特徴（将来用。MVPは未使用でも口だけ用意）
  extractFeaturesFromNote(note: string): Promise<Partial<Pick<User, "skills" | "accommodations">>>;
  // マッチ結果 → 支援員向け「対話のきっかけ」下書き
  generateStaffPrompt(input: { user: User; job: Job; result: Omit<MatchResult, "staffPrompt"> }): Promise<string>;
}
```

- `MockLlmClient`：テンプレートベースで `staffPrompt` を決定論的に生成（root では LLM 不要で動く）。
- 実クライアントに差し替える場合も `CLAUDE.md` §4/§6 を維持：開発中は合成データのみ／生成文は必ず人が確認。
- （将来の温度の目安：抽出は低温、説明文はやや高温。MVPでは未使用）

---

## 8. 画面仕様（MVP）

UIは既存デッキの "Compass / 主要画面" のトーンに合わせる（左に支援員ナビ、同じ画面を本人と見る）。

### S1. 利用者ダッシュボード
- 合成利用者の一覧から1人を選ぶ。仮名・カテゴリ・直近の `conditionBand` を軽く表示。

### S2. 適職マッチング結果（メイン）
- 選んだ利用者に対する **上位3件の職務候補**をカードで表示。各カード：
  - 職務名（＋カテゴリ）
  - **適合度の目安**：バンド（高い／中程度／要相談）を主、数値は補助。
  - **なぜ合う（根拠）**：`reasons` を箇条書き。
  - **必要スキルとのギャップ**：`skillGaps`（"あと1段階" 等）＝スキルパス。
  - **働き方フィット**：`workStyleFit`。
  - **支援員向け：対話のきっかけ**：`staffPrompt`（**「AIの下書き・要確認」タグ＋編集／非表示**）。
- 画面下部に常設：「**AIは候補と理由の提示のみ。最終判断は支援員と本人。**」
- （S3 スキルパス詳細・S4 働き方フィットは、MVPでは S2 カード内のセクション or タブで可）

### 表示の絶対則（再掲・受け入れ基準に含む）
- スコアは「**この職務との適合度の目安**」として、根拠＋次の一手と必ずセット。
- 「あなたは○○%」「向いていない」「不向き」表記を作らない。
- AI生成テキストは下書き扱い・確認導線つき・自動確定しない。

---

## 9. 受け入れ基準（Acceptance Criteria）

**機能**
- [ ] Given 合成利用者一覧、When 1人選ぶ、Then その人の上位3職務が根拠つきで表示される
- [ ] 各候補に reasons / skillGaps / workStyleFit / staffPrompt が揃う
- [ ] スコアの根拠（効いた要因）を画面で確認できる（ブラックボックスでない）

**倫理UI（`CLAUDE.md` §2 準拠・必須）**
- [ ] 全画面に「AIは候補と理由の提示のみ。最終判断は支援員と本人。」が出る
- [ ] スコアは「適合度の目安」表示で、人を主語にした断定や "不向き" 表記が無い
- [ ] AI生成文に「下書き・要確認」タグと編集／非表示の導線がある
- [ ] 自動で決定・確定・絞り込みを行うボタン／関数が無い

**安全・品質**
- [ ] リポジトリ・ログ・（あれば）APIに実在の個人情報が無い（合成データのみ・実名なし）
- [ ] matching は純粋関数＋ユニットテストで、合成データに対し期待どおり
- [ ] `npm run typecheck` / `lint` / `test` が通る／README あり

---

## 10. ビルドフェーズ（小さく・順番に）

- **Phase 0 — 土台**：Vite+React+TS+Tailwind 雛形、`types.ts`、`/src/data` の合成データ（§12）。
- **Phase 1 — マッチング**：`/src/matching`（純粋関数）＋ユニットテスト。重みは `weights.ts`。
- **Phase 2 — UI**：S1（利用者選択）→ S2（候補カード：根拠・ギャップ・働き方）。倫理表示も同時に。
- **Phase 3 — LLM**：`LlmClient` 型＋`MockLlmClient` を `staffPrompt` に接続。下書き確認UI。
- **Phase 4 — 仕上げ**：倫理UI/アクセシビリティ点検、README、`typecheck/lint/test` 緑化。

各フェーズ完了で §9 の該当項目を満たすこと。

---

## 11. リポジトリ構成（目安）

```
compass/
  src/
    types.ts
    data/            # 合成データ（skills/users/jobs JSON or TS）
    matching/        # 純粋関数 + weights.ts + *.test.ts
    llm/             # LlmClient 型 + MockLlmClient
    components/      # UIコンポーネント
    App.tsx
  README.md          # 起動手順 + 「データは合成」明記
  CLAUDE.md          # 本リポジトリの絶対ルール
  SPEC.md            # 本書
```

---

## 12. 合成データ サンプル（種。Claude Code が目標数まで拡張する）

目標規模：skills ~12、users ~6、jobs ~10。まずこの種から。**すべて架空。**

```jsonc
// skills (抜粋)
[
  { "id": "s_html",  "name": "HTML/CSS",        "category": "IT" },
  { "id": "s_test",  "name": "手動テスト",       "category": "IT" },
  { "id": "s_autotest","name": "テスト自動化",   "category": "IT" },
  { "id": "s_bugrep","name": "バグ報告の記述",   "category": "IT" },
  { "id": "s_manual","name": "マニュアル理解",   "category": "作業" },
  { "id": "s_pcbasic","name": "PC基本操作",      "category": "事務" },
  { "id": "s_inquiry","name": "問い合わせ対応",  "category": "対人" }
]

// users (抜粋・仮名・合成)
[
  {
    "id": "U001", "alias": "利用者A",
    "skills": { "s_test": 3, "s_pcbasic": 3, "s_autotest": 1, "s_bugrep": 1, "s_html": 1 },
    "attendanceStability": 0.85,
    "workStyle": { "remote": true, "shortHours": true, "lowDeadline": true },
    "accommodations": ["静かな環境", "指示は文章で"],
    "conditionBand": "波あり",
    "aptitudeSummary": "手順の正確さ・注意の持続が高い傾向（合成）",
    "interviewNote": "細かい確認作業が得意。締切が厳しいと体調を崩しやすい（合成メモ）"
  }
]

// jobs (抜粋・合成)
[
  {
    "id": "J001", "title": "QA・テスター", "category": "IT", "jobTagId": null,
    "requiredSkills": { "s_test": 2, "s_autotest": 2, "s_bugrep": 2, "s_pcbasic": 2 },
    "workStyle": { "remoteOk": true, "shortHoursOk": true, "deadlinePressure": "low" },
    "partnerHasOpenings": true
  },
  {
    "id": "J002", "title": "保守運用サポート", "category": "IT", "jobTagId": null,
    "requiredSkills": { "s_manual": 2, "s_pcbasic": 2, "s_inquiry": 2 },
    "workStyle": { "remoteOk": false, "shortHoursOk": true, "deadlinePressure": "mid" },
    "partnerHasOpenings": true
  }
]
```

例（期待アウトプットの感触）：U001 × J001 → 適合度の目安「高い」／根拠「手動テスト・PC基本操作が到達」「在宅・時短・低締切が希望と一致」／ギャップ「テスト自動化：あと1段階」「バグ報告の記述：あと1段階」。

---

## 13. Open Questions（実装前/中に確認）

- [data/らく] スキル体系は IT中心でよいか、事務・対人もどこまで合成するか。
- [らく] スコアの数値（例：82）を画面に出すか、バンドのみにするか（既定：バンドを主・数値は補助）。
- [eng] スタイルは Tailwind 直書きか、最小のデザイントークン（デッキの teal/green/navy）を `tailwind.config` に入れるか。
- [eng] テストランナーは Vitest を既定とするか（Vite と統合しやすいため既定の想定。`CLAUDE.md` Commands を参照）。
- [将来] O*NET ベクトル／実績較正をどの段階で差し込むか（MVPは口だけ）。
- [将来] Seed の「気分×体調」データを `conditionBand` の入力にどう繋ぐか（感情コンピューティングの交点）。

---

## 14. 将来（v2 以降・置き場）

実績ラベルによる較正 / O*NET × コサイン類似度 / 厚労省 job tag 連携 / 求人連携 / 同意・保管フロー / 多施設対応。**いずれも `CLAUDE.md` の絶対ルールを前提に。**
