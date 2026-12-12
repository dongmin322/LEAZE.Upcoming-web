"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleButton } from "../auth-screen";
import { getToken, loadMe, safeNext, setToken, signupHref, startLogin, takeNext } from "../auth";
import { Icon, routes } from "../ui";

export default function LoginScreen() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next")) ?? routes.community;
  const [status, setStatus] = useState("");

  useEffect(() => {
    // The Worker sends the browser back here with #token=... (or #error=...). Read it once and wipe it
    // from the address bar so the token is not left in history.
    const hash = new URLSearchParams(location.hash.slice(1));
    const returned = hash.has("token") || hash.has("error");
    if (returned) history.replaceState(null, "", location.pathname);
    if (hash.get("error")) {
      setStatus(hash.get("error") ?? "");
      return;
    }
    const token = hash.get("token");
    if (token) setToken(token);
    if (!getToken()) return;

    // Already signed in (or just came back): go on, through signup first if it is not finished.
    const target = returned ? takeNext() : next;
    setStatus("로그인하는 중이에요...");
    loadMe().then((me) => {
      if (!me) setStatus(returned ? "로그인 정보를 확인하지 못했어요. 다시 시도해 주세요." : "");
      else router.replace(me.signedUp ? target : signupHref(target));
    });
  }, [next, router]);

  return (
    <div className="auth-body">
      <GoogleButton label="구글 계정으로 로그인" onClick={() => startLogin(next)} disabled={status === "로그인하는 중이에요..."} />
      <p className="auth-note">
        비밀번호는 받지 않아요. 구글 계정의 식별 번호만 확인하고, 이름이나 이메일은 저장하지 않아요.
      </p>
      {status && (
        <p className="auth-status" role="status">
          {status}
        </p>
      )}
      <p className="auth-switch">
        아직 계정이 없으신가요?{" "}
        <Link href={signupHref(next)}>
          회원가입 하기
          <Icon name="arrow" size={14} />
        </Link>
      </p>
    </div>
  );
}
