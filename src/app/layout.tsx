import type { Metadata } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "TalkMate",
  description: "AI 对话应用",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="bg-slate-950 text-slate-100 antialiased">
        {/* 居中的移动端容器 */}
        <div className="mx-auto w-full max-w-2xl h-dvh bg-slate-900 relative shadow-2xl overflow-hidden flex flex-col">
          <main className="flex-1 overflow-hidden relative">
            {children}
          </main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}