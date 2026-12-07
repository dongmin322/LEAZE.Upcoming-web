import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, navItems } from "./ui";

// Shared body for the 404 page and for menu pages whose screens are not built yet.
export default function StatusPage({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="status-page">
      <div className="shell status-inner">
        <p className="eyebrow" lang="en">
          {eyebrow}
        </p>
        <h1>{title}</h1>
        <p className="status-description">{children}</p>
        <Link className="primary-link" href="/">
          홈으로 돌아가기
          <Icon name="arrow" size={17} />
        </Link>
        <nav className="status-links" aria-label="다른 페이지">
          {navItems.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}

export function ComingSoon({ name }: { name: string }) {
  return (
    <StatusPage eyebrow="Coming soon" title={`${name} 페이지를 준비하고 있어요`}>
      화면을 만드는 중이에요. 준비가 끝나면 이곳에서 바로 만나보실 수 있어요.
    </StatusPage>
  );
}
