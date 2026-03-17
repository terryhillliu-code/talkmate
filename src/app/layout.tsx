import type { Metadata, Viewport } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "TalkMate",
  description: "AI 表达训练伙伴",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="apple-touch-icon" href="/icon.svg" />
      </head>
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