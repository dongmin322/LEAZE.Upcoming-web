"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SideTitle } from "../community-page/parts";
import { helpItems, Icon, routes } from "../ui";

export default function HelpNav() {
  const path = usePathname().replace(/\/+$/, "");
  const links = [["도움말 홈", routes.help], ...helpItems.map(([label, slug]) => [label, `${routes.help}/${slug}`])];
  return (
    <nav className="cm-side-card" aria-labelledby="help-nav-title">
      <SideTitle id="help-nav-title">도움말 바로가기</SideTitle>
      <ul className="hp-nav">
        {links.map(([label, href]) => (
          <li key={href}>
            <Link href={href} aria-current={path === href ? "page" : undefined}>
              {label}
              <Icon name="chevron" size={14} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
