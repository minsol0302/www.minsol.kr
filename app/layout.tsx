import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "계약한눈 | OneLook Contract",
  description:
    "계약서를 한눈에 요약·분석하는 AI 법률/계약 분석기. 업로드 한 번으로 위험 조항 탐지, 수정 제안, 리스크 점수까지.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
          <header className="border-b border-zinc-200 bg-white/90 backdrop-blur-sm dark:border-white/10 dark:bg-black/60">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
              <a href="/" className="flex items-baseline gap-2 leading-tight">
                <span className="text-base font-semibold tracking-tight text-[#367bb8] dark:text-[#95c4f0]">
                  계약한눈
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  OneLook Contract
                </span>
              </a>

              <nav className="hidden items-center gap-6 text-sm text-zinc-600 sm:flex dark:text-zinc-300">
                <a href="/upload" className="hover:text-[#367bb8] dark:hover:text-[#95c4f0]">
                  계약 업로드 및 분석
                </a>
                <a
                  href="/dashboard"
                  className="hover:text-[#367bb8] dark:hover:text-[#95c4f0]"
                >
                  대시보드
                </a>
                <a href="/chat" className="hover:text-[#367bb8] dark:hover:text-[#95c4f0]">
                  AI 계약 챗봇
                </a>
                <a
                  href="/manage"
                  className="hover:text-[#367bb8] dark:hover:text-[#95c4f0]"
                >
                  계약 관리
                </a>
              </nav>

              <div className="flex items-center gap-2">
                <a
                  href="/login"
                  className="inline-flex rounded-full px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-[#e4f1fb] dark:text-zinc-300 dark:hover:bg-white/10"
                >
                  로그인
                </a>
                <a
                  href="/mypage"
                  className="inline-flex items-center rounded-full bg-[#367bb8] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#2d6495] dark:bg-[#367bb8] dark:text-white dark:hover:bg-[#2d6495]"
                >
                  마이페이지
                </a>
              </div>
            </div>
          </header>

          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
