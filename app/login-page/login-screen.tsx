"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthField, GoogleButton } from "../auth-screen";
import { emailLogin, getToken, loadMe, safeNext, setToken, signupHref, startLogin, takeNext } from "../auth";
import { Icon, routes } from "../ui";

export default function LoginScreen() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next")) ?? routes.community;
  const [status, setStatus] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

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
    setBusy(true);
    setStatus("로그인하는 중이에요...");
    loadMe().then((me) => {
      if (me) return router.replace(me.signedUp ? target : signupHref(target));
      setBusy(false);
      setStatus(returned ? "로그인 정보를 확인하지 못했어요. 다시 시도해 주세요." : "");
    });
  }, [next, router]);

  return (
    <div className="auth-body">
      <form
        className="auth-body"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          if (!email.trim() || !password) return setStatus("이메일과 비밀번호를 입력해 주세요.");
          setBusy(true);
          setStatus("");
          try {
            await emailLogin(email, password);
            router.replace(next); // email accounts finish signup in one step
          } catch (reason) {
            setStatus((reason as Error).message);
            setBusy(false);
          }
        }}
      >
        <AuthField id="login-email" label="이메일" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="example@email.com" />
        <AuthField id="login-password" label="비밀번호" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
        <button type="submit" className="auth-submit" disabled={busy}>
          로그인
          <Icon name="arrow" size={15} />
        </button>
      </form>
      {status && (
        <p className="auth-status" role="status">
          {status}
        </p>
      )}
      <p className="auth-or">또는</p>
      <GoogleButton label="구글 계정으로 로그인" onClick={() => startLogin(next)} disabled={busy} />
      <p className="auth-note">구글 로그인은 비밀번호를 받지 않고, 구글 계정의 식별 번호만 확인해요.</p>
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
