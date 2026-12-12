"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadMe, loginHref } from "../auth";
import { routes } from "../ui";
import AdminMembers from "./admin-members";
import AdminPlants from "./admin-plants";
import AdminReports from "./admin-reports";
import AdminStats from "./admin-stats";

// The console's tabs; the open one is kept in the address (#members) so it survives a reload.
const tabs = [
  ["stats", "데이터 분석"],
  ["members", "회원·제재"],
  ["plants", "도감 원물"],
  ["reports", "신고·문의"],
] as const;
type Tab = (typeof tabs)[number][0];
const tabFromHash = (): Tab => tabs.find(([id]) => `#${id}` === location.hash)?.[0] ?? "stats";

export default function AdminBoard() {
  // undefined while checking; false when this visitor is not an admin.
  const [allowed, setAllowed] = useState<boolean>();
  const [tab, setTab] = useState<Tab>("stats");
  const [status, setStatus] = useState("");

  useEffect(() => {
    setTab(tabFromHash());
    loadMe().then((me) => setAllowed(!!me?.admin));
  }, []);

  if (allowed === undefined) return null;
  if (!allowed)
    return (
      <div className="shell cmd-layout">
        <p className="cm-empty">
          관리자만 볼 수 있는 페이지예요.{" "}
          <Link href={loginHref(routes.admin)} className="doc-inline-link">
            관리자 계정으로 로그인
          </Link>
        </p>
      </div>
    );

  const open = (next: Tab) => {
    setTab(next);
    setStatus("");
    history.replaceState(null, "", `#${next}`);
  };

  return (
    <div className="shell ac-layout">
      <nav className="ac-nav" aria-label="관리 메뉴">
        <h1>관리 콘솔</h1>
        <ul>
          {tabs.map(([id, label]) => (
            <li key={id}>
              <button type="button" aria-current={tab === id ? "page" : undefined} onClick={() => open(id)}>
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mb-content ac-main">
      {status && (
        <p className="doc-draft mb-notice" role="status">
          {status}
        </p>
      )}
      {tab === "stats" && <AdminStats say={setStatus} />}
      {tab === "members" && <AdminMembers say={setStatus} />}
      {tab === "plants" && <AdminPlants say={setStatus} />}
      {tab === "reports" && <AdminReports say={setStatus} />}
      </div>
    </div>
  );
}
