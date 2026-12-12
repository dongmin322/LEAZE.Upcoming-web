"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { deleteAccount, loadMe, loginHref, logout, signupHref, type Me } from "./auth";
import { Icon, routes } from "./ui";

// Account box on the member page: login link, or the signed-in name with logout and account deletion.
export default function LoginCard() {
  // undefined while checking the stored token.
  const [me, setMe] = useState<Me | null>();
  const [error, setError] = useState("");
  useEffect(() => {
    loadMe().then(setMe);
  }, []);

  if (me === undefined) return null;
  return (
    <section className="cm-side-card login-card" aria-label="계정">
      {!me ? (
        <>
          <p>로그인하면 이야기를 올리고, 어느 기기에서든 내 글을 고칠 수 있어요.</p>
          <Link href={loginHref(routes.member)} className="cm-button login-link">
            로그인 / 회원가입
            <Icon name="arrow" size={15} />
          </Link>
        </>
      ) : !me.signedUp ? (
        <>
          <p>회원가입을 마치지 않았어요. 닉네임을 정하고 약관에 동의해 주세요.</p>
          <Link href={signupHref(routes.member)} className="cm-button login-link">
            회원가입 마치기
            <Icon name="arrow" size={15} />
          </Link>
        </>
      ) : (
        <>
          <p>
            <b>{me.name}</b>님으로 로그인했어요.
          </p>
          <div className="login-actions">
            <button type="button" className="cmd-action" onClick={() => logout().then(() => setMe(null))}>
              로그아웃
            </button>
            <button
              type="button"
              className="cmd-action cmd-action-danger"
              onClick={async () => {
                if (!window.confirm("회원 탈퇴할까요? 내가 쓴 이야기도 모두 삭제되고 되돌릴 수 없어요.")) return;
                try {
                  await deleteAccount();
                  setMe(null);
                } catch (reason) {
                  setError(reason instanceof Error ? reason.message : "탈퇴하지 못했어요.");
                }
              }}
            >
              회원 탈퇴
            </button>
          </div>
        </>
      )}
      {error && <p role="status">{error}</p>}
    </section>
  );
}
