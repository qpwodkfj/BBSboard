import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "GTEC 게시판",
  description: "Next.js · Supabase 게시판",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&family=Roboto:wght@300;400;500;700&display=swap"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-10">{children}</main>
        <footer className="bg-footer py-8 text-[13px] text-white/70">
          <div className="mx-auto max-w-[1200px] px-5">
            <p>GTEC 게시판 · 학생 프로젝트</p>
            <p className="mt-1">Next.js · Supabase · Vercel · Tiptap · shadcn/ui</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
