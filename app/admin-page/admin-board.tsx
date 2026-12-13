"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiCall, loadMe, loginHref } from "../auth";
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
  // undefined while checking; "none" for visitors who are not admins; "locked" until the access code is entered.
  const [access, setAccess] = useState<"none" | "locked" | "open">();
  const [tab, setTab] = useState<Tab>("stats");
  const [status, setStatus] = useState("");

  useEffect(() => {
    setTab(tabFromHash());
    loadMe().then((me) => setAccess(!me?.admin ? "none" : me.adminOpen ? "open" : "locked"));
  }, []);

  if (access === undefined) return null;
  if (access === "locked") return <UnlockForm onOpen={() => setAccess("open")} />;
  if (access === "none")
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
        <button
          type="button"
          className="cmd-action ac-lock"
          onClick={() => apiCall("/api/admin/lock", { method: "POST" }).finally(() => setAccess("locked"))}
        >
          콘솔 잠그기
        </button>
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

// Second step after the admin login: the access code, checked by the Worker against a hash.
// It opens admin routes for this login for 2 hours.
function UnlockForm({ onOpen }: { onOpen: () => void }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <div className="shell ac-unlock">
      <form
        className="cm-side-card hp-form"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          try {
            await apiCall("/api/admin/unlock", {
              method: "POST",
              body: JSON.stringify({ code: String(new FormData(event.currentTarget).get("code")) }),
            });
            onOpen();
          } catch (reason) {
            setError(reason instanceof Error ? reason.message : "확인하지 못했어요.");
          }
          setPending(false);
        }}
      >
        <h1>관리 콘솔 접근 코드</h1>
        <p className="mb-caption">관리자 계정 확인을 마쳤어요. 접근 코드를 입력하면 2시간 동안 콘솔을 쓸 수 있어요.</p>
        <label>
          <span>접근 코드</span>
          <input name="code" type="password" required autoComplete="off" autoFocus placeholder="XXXXX-XXXXX-XXXXX-XXXXX" />
        </label>
        {error && (
          <p className="ac-error" role="alert">
            {error}
          </p>
        )}
        <div className="login-actions">
          <button type="submit" className="cmd-action" disabled={pending}>
            확인
          </button>
        </div>
      </form>
    </div>
  );
}
