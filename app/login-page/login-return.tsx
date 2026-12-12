"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { setToken, takeReturnPath } from "../auth";
import { routes } from "../ui";

// The Worker sends the browser here with #token=... (or #error=...) after Google login.
// The fragment is read once and wiped from the address bar so the token is not left in history.
export default function LoginReturn() {
  const [error, setError] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, "", location.pathname);
    const token = params.get("token");
    if (!token) {
      setError(params.get("error") ?? "로그인 정보를 받지 못했어요.");
      return;
    }
    setToken(token);
    location.replace(takeReturnPath() ?? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${routes.community}/`);
  }, []);

  return (
    <p className="cm-empty" role="status">
      {error ? (
        <>
          {error}{" "}
          <Link href={routes.community} className="doc-inline-link">
            커뮤니티로 돌아가기
          </Link>
        </>
      ) : (
        "로그인하는 중이에요..."
      )}
    </p>
  );
}
