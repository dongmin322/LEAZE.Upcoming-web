import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";
import Header from "./header";
import PageViews from "./page-views";
import { brand, helpItems, routes, Wordmark } from "./ui";

export const metadata: Metadata = {
  title: { default: brand, template: `%s · ${brand}` },
};

// Next's static export inlines its bootstrap scripts, so script-src needs 'unsafe-inline';
// the policy still blocks scripts, frames, plugins and requests from any other origin.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  // Members' post photos are served by the Worker API.
  `img-src 'self' data: blob: ${process.env.NEXT_PUBLIC_API_URL ?? ""}`.trim(),
  // The Worker API (NEXT_PUBLIC_API_URL, set at build time) is the only other origin pages may call.
  `connect-src 'self' ${process.env.NEXT_PUBLIC_API_URL ?? ""}`.trim(),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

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
          <div>
            <h2>도움말</h2>
            {helpItems.map(([label, id]) => (
              <Link key={id} href={`${routes.help}#${id}`}>
                {label}
              </Link>
            ))}
          </div>
          <div>
            <h2>회사 소개</h2>
            <Link href={routes.brand}>{brand}</Link>
            <Link href={routes.terms}>이용약관</Link>
            <Link href={routes.privacy}>개인정보처리방침</Link>
          </div>
        </div>
        <p className="copyright" lang="en">
          © 2024 {brand}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* GitHub Pages cannot send security headers, so the policy ships as meta tags.
            Adding a new outside origin (fonts, images, APIs) means adding it here too. */}
        <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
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
        <PageViews />
      </body>
    </html>
  );
}
