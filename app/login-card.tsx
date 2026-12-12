"use client";

import { useEffect, useState } from "react";
import { deleteAccount, loadMe, logout, startLogin, type Me } from "./auth";
import { Icon } from "./ui";

// Login state with the actions that go with it. `onChange` lets a page react (e.g. show the write form).
export default function LoginCard({ onChange }: { onChange?: (me: Me | null) => void }) {
  // undefined while checking the stored token.
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [error, setError] = useState("");
  useEffect(() => {
    loadMe().then((value) => {
      setMe(value);
      onChange?.(value);
    });
  }, [onChange]);
  const signOut = () => {
    setMe(null);
    onChange?.(null);
  };

  if (me === undefined) return null;
  return (
    <section className="cm-side-card login-card" aria-label="로그인">
      {me ? (
        <>
          <p>
            <b>{me.name}</b>님으로 로그인했어요.
          </p>
          <div className="login-actions">
            <button type="button" className="cmd-action" onClick={() => logout().then(signOut)}>
              로그아웃
            </button>
            <button
              type="button"
              className="cmd-action cmd-action-danger"
              onClick={async () => {
                if (!window.confirm("회원 탈퇴할까요? 내가 쓴 이야기도 모두 삭제되고 되돌릴 수 없어요.")) return;
                try {
                  await deleteAccount();
                  signOut();
                } catch (reason) {
                  setError(reason instanceof Error ? reason.message : "탈퇴하지 못했어요.");
                }
              }}
            >
              회원 탈퇴
            </button>
          </div>
        </>
      ) : (
        <>
          <p>이야기를 올리려면 로그인해 주세요. 구글 계정의 식별 번호만 받고, 이름이나 이메일은 받지 않아요.</p>
          <button type="button" className="cm-button" onClick={startLogin}>
            <Icon name="arrow" size={15} />
            구글로 로그인
          </button>
        </>
      )}
      {error && <p role="status">{error}</p>}
    </section>
  );
}
