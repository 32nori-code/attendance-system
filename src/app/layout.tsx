import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "勤怠管理システム",
  description: "勤怠管理システム",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="bg-bg font-sans text-gray-900 leading-relaxed">
        <nav className="bg-primary flex flex-wrap items-center gap-2 md:gap-6 px-4 md:px-6 py-2 md:py-0 md:h-14">
          <span className="text-white text-lg font-bold mr-2 md:mr-4">勤怠管理</span>
          <Link href="/" className="text-white/85 text-sm px-3 py-2 rounded hover:bg-white/15 hover:text-white no-underline">ダッシュボード</Link>
          <Link href="/clock" className="text-white/85 text-sm px-3 py-2 rounded hover:bg-white/15 hover:text-white no-underline">出退勤打刻</Link>
          <Link href="/employees" className="text-white/85 text-sm px-3 py-2 rounded hover:bg-white/15 hover:text-white no-underline">従業員管理</Link>
          <Link href="/attendance" className="text-white/85 text-sm px-3 py-2 rounded hover:bg-white/15 hover:text-white no-underline">勤怠一覧</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
