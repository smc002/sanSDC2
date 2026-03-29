import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "三国搜打撤 Demo",
  description: "三国背景策略搜打撤核心系统演示"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
