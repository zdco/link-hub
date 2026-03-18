import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Link Hub - 内部导航",
  description: "公司内部网址导航站",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
