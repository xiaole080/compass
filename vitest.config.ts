import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// 認可・同意などの純粋ロジックを Node 環境で検証する。
// 実 RLS（DBレベル）の検証は Supabase 接続後（supabase/ の SQL を参照）。
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
