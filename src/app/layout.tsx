import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Compass — 就労支援プラットフォーム（合成データ）",
  description: "目標・タスク・体調を記録し、支援員との対話を観点提示で助ける（MVP）",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
