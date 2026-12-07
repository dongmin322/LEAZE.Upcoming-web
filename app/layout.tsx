import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";
import Header from "./header";
import { navItems, routes, Wordmark } from "./ui";

export const metadata: Metadata = { title: "Herba & Recipe" };

function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-main">
          <div className="footer-brand">
            <Wordmark />
            <p>식물과 이야기가 머무는 곳</p>
            <p>
              작은 식물이 전하는 향과 맛,
              <br />
              오늘도, 더 평온한 하루를 위해.
            </p>
          </div>
          <nav aria-label="서비스">
            <h2>서비스</h2>
            {navItems.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </nav>
          <div>
            <h2>도움말</h2>
            <p>공지사항</p>
            <p>자주 묻는 질문</p>
            <p>이용 가이드</p>
            <p>문의하기</p>
          </div>
          <div>
            <h2>회사 소개</h2>
            <Link href="/">Herba &amp; Recipe</Link>
            <Link href={`${routes.community}#stories`}>Our Story</Link>
            <p>이용약관</p>
            <p>개인정보처리방침</p>
          </div>
        </div>
        <p className="copyright" lang="en">
          © 2024 Herba &amp; Recipe. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Great+Vibes&family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Serif+KR:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
