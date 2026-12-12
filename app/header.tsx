"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getToken, loginHref } from "./auth";
import { runSearch, searchScope } from "./search";
import { Icon, navItems, routes, Wordmark } from "./ui";

export default function Header() {
  const [panel, setPanel] = useState<"search" | "menu" | null>(null);
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const scope = searchScope(pathname);
  const typed = query.trim().length > 0;
  const results = runSearch(scope, query);

  // Login and signup screens keep only the logo (기획서 GNB 규칙); so does the admin console, which has its own menu.
  const bare = [routes.login, routes.signup, routes.admin].some((route) => pathname.startsWith(route));
  // A stored token is enough to choose the profile link; the member page checks it for real.
  const [signedIn, setSignedIn] = useState(false);

  // Each page searches different content, so start fresh after navigating.
  useEffect(() => {
    setQuery("");
    setPanel(null);
    setSignedIn(!!getToken());
  }, [pathname]);
  const navigation = navItems.map(([label, href]) => (
    <Link
      key={href}
      href={href}
      aria-current={
        pathname.replace(/\/$/, "") === href || pathname.startsWith(`${href}/`) ? "page" : undefined
      }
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
        {!bare && (
          <>
            <nav className="desktop-nav" aria-label="주 메뉴">
              {navigation}
            </nav>
            <div className="header-actions">
              <button
                type="button"
                aria-label={panel === "search" ? "검색 닫기" : scope.label}
                aria-expanded={panel === "search"}
                aria-controls="header-search"
                className="icon-button"
                onClick={() => setPanel(panel === "search" ? null : "search")}
              >
                <Icon name={panel === "search" ? "close" : "search"} size={21} />
              </button>
              <Link
                href={signedIn ? routes.member : loginHref(pathname)}
                onClick={() => setPanel(null)}
                aria-label={signedIn ? "회원 정보" : "로그인"}
                className="icon-button profile-link"
              >
                <Icon name="profile" size={23} />
              </Link>
              {/* Only on narrow screens, where the menu links above are hidden (globals.css .menu-button). */}
              <button
                type="button"
                aria-label={panel === "menu" ? "메뉴 닫기" : "메뉴 열기"}
                aria-expanded={panel === "menu"}
                aria-controls="header-menu"
                className="icon-button menu-button"
                onClick={() => setPanel(panel === "menu" ? null : "menu")}
              >
                <Icon name={panel === "menu" ? "close" : "menu"} size={23} />
              </button>
            </div>
            <div className="header-panel search-panel" id="header-search" hidden={panel !== "search"}>
              <label htmlFor="site-search">{scope.label}</label>
              <input
                id="site-search"
                type="search"
                value={query}
                placeholder={scope.placeholder}
                onChange={(event) => setQuery(event.target.value)}
              />
              {(typed || results.length > 0) && (
                <div className="search-results" aria-live="polite">
                  {results.length ? (
                    results.map((result) => (
                      <Link key={result.key} href={result.href} onClick={() => setPanel(null)}>
                        <b>{result.title}</b>
                        <span>{result.detail}</span>
                      </Link>
                    ))
                  ) : (
                    <p>{scope.empty}</p>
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
          </>
        )}
      </div>
    </header>
  );
}
