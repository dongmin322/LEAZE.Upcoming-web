"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { plants } from "./catalog";
import { Icon, navItems, routes, Wordmark } from "./ui";

export default function Header() {
  const [panel, setPanel] = useState<"search" | "menu" | null>(null);
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const term = query.trim().toLowerCase();
  const results = term
    ? plants
        .filter(({ name, english, tags }) =>
          `${name} ${english} ${tags.join(" ")}`.toLowerCase().includes(term),
        )
        .slice(0, 5)
    : [];
  const navigation = navItems.map(([label, href]) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname.replace(/\/$/, "") === href ? "page" : undefined}
      onClick={() => setPanel(null)}
    >
      {label}
    </Link>
  ));

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape") setPanel(null);
      }}
    >
      <div className="shell header-inner">
        <Wordmark />
        <nav className="desktop-nav" aria-label="주 메뉴">
          {navigation}
        </nav>
        <div className="header-actions">
          <button
            type="button"
            aria-label={panel === "search" ? "검색 닫기" : "식물 검색"}
            aria-expanded={panel === "search"}
            aria-controls="header-search"
            className="icon-button"
            onClick={() => setPanel(panel === "search" ? null : "search")}
          >
            <Icon name={panel === "search" ? "close" : "search"} size={21} />
          </button>
          <Link
            href={routes.library}
            onClick={() => setPanel(null)}
            aria-label="나의 서재"
            className="icon-button profile-link"
          >
            <Icon name="profile" size={23} />
          </Link>
          <button
            type="button"
            aria-label={panel === "menu" ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={panel === "menu"}
            aria-controls="header-menu"
            className="icon-button"
            onClick={() => setPanel(panel === "menu" ? null : "menu")}
          >
            <Icon name={panel === "menu" ? "close" : "menu"} size={23} />
          </button>
        </div>
        <div className="header-panel search-panel" id="header-search" hidden={panel !== "search"}>
          <label htmlFor="plant-search">식물 검색</label>
          <input
            id="plant-search"
            type="search"
            value={query}
            placeholder="이름 또는 분류를 입력하세요"
            onChange={(event) => setQuery(event.target.value)}
          />
          {term && (
            <div className="search-results" aria-live="polite">
              {results.length ? (
                results.map((plant) => (
                  <Link
                    key={plant.id}
                    href={`${routes.herb}?plant=${plant.id}`}
                    onClick={() => setPanel(null)}
                  >
                    {plant.name}
                    <span lang="en">{plant.english}</span>
                  </Link>
                ))
              ) : (
                <p>일치하는 식물이 없습니다.</p>
              )}
            </div>
          )}
        </div>
        <nav
          className="header-panel menu-panel"
          id="header-menu"
          aria-label="전체 메뉴"
          hidden={panel !== "menu"}
        >
          {navigation}
        </nav>
      </div>
    </header>
  );
}
