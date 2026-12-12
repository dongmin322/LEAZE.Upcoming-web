"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleButton } from "../auth-screen";
import { loadMe, loginHref, safeNext, signup, startLogin, type Me } from "../auth";
import { Icon, routes } from "../ui";

const consents = [
  { key: "age", label: "(필수) 만 14세 이상입니다." },
  { key: "terms", label: "(필수) 이용약관에 동의합니다.", href: routes.terms },
  { key: "privacy", label: "(필수) 개인정보 수집 및 이용에 동의합니다.", href: routes.privacy },
] as const;
type ConsentKey = (typeof consents)[number]["key"];

export default function SignupScreen() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next")) ?? routes.community;
  // undefined while checking login.
  const [me, setMe] = useState<Me | null>();
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState<Record<ConsentKey, boolean>>({ age: false, terms: false, privacy: false });
  const [errors, setErrors] = useState<{ name?: string; consent?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadMe().then((value) => {
      if (value?.signedUp) router.replace(next);
      else setMe(value);
    });
  }, [next, router]);

  if (me === undefined) return null;

  // Step 1: no Google account yet. After Google, the login screen sends unfinished signups back here.
  if (!me)
    return (
      <div className="auth-body">
        <ol className="auth-steps">
          <li aria-current="step">구글 계정 확인</li>
          <li>닉네임·약관 동의</li>
        </ol>
        <GoogleButton label="구글 계정으로 시작하기" onClick={() => startLogin(next)} />
        <p className="auth-note">비밀번호 없이 구글 계정으로 가입해요. 이름이나 이메일은 저장하지 않아요.</p>
        <p className="auth-switch">
          이미 계정이 있으신가요?{" "}
          <Link href={loginHref(next)}>
            로그인 하기
            <Icon name="arrow" size={14} />
          </Link>
        </p>
      </div>
    );

  const allAgreed = consents.every(({ key }) => agreed[key]);

  // Step 2: nickname and consents. Errors sit under the input they belong to (화면 상태 정의: 입력 오류).
  return (
    <form
      className="auth-body"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const trimmed = name.trim();
        const found = {
          name: /^[\p{L}\p{N}_ ]{2,12}$/u.test(trimmed) ? undefined : "닉네임은 2~12자의 한글·영문·숫자로 적어 주세요.",
          consent: allAgreed ? undefined : "필수 항목에 모두 동의해 주세요.",
        };
        setErrors(found);
        if (found.name || found.consent) return;
        setSaving(true);
        try {
          await signup({ name: trimmed, ...agreed });
          router.replace(next);
        } catch (reason) {
          const { message, field } = reason as Error & { field: string };
          setErrors({ [field === "name" || field === "consent" ? field : "form"]: message });
          setSaving(false);
        }
      }}
    >
      <ol className="auth-steps">
        <li>구글 계정 확인</li>
        <li aria-current="step">닉네임·약관 동의</li>
      </ol>
      <label className="auth-field">
        <span>닉네임</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={12}
          placeholder="다른 사용자에게 표시되는 이름을 입력해주세요."
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "signup-name-error" : undefined}
          autoComplete="nickname"
        />
        {errors.name && (
          <small id="signup-name-error" className="auth-error">
            {errors.name}
          </small>
        )}
      </label>
      <fieldset className="auth-consents" aria-describedby={errors.consent ? "signup-consent-error" : undefined}>
        <legend className="sr-only">약관 동의</legend>
        <label className="auth-check auth-check-all">
          <input
            type="checkbox"
            checked={allAgreed}
            onChange={(event) => setAgreed({ age: event.target.checked, terms: event.target.checked, privacy: event.target.checked })}
          />
          모두 동의합니다.
        </label>
        {consents.map((consent) => (
          <div className="auth-check-row" key={consent.key}>
            <label className="auth-check">
              <input
                type="checkbox"
                checked={agreed[consent.key]}
                onChange={(event) => setAgreed((current) => ({ ...current, [consent.key]: event.target.checked }))}
              />
              {consent.label}
            </label>
            {"href" in consent && (
              <Link href={consent.href} target="_blank" className="auth-view">
                보기
              </Link>
            )}
          </div>
        ))}
        {errors.consent && (
          <small id="signup-consent-error" className="auth-error">
            {errors.consent}
          </small>
        )}
      </fieldset>
      {errors.form && (
        <p className="auth-error" role="alert">
          {errors.form}
        </p>
      )}
      <button type="submit" className="auth-submit" disabled={saving}>
        가입 완료
        <Icon name="arrow" size={15} />
      </button>
    </form>
  );
}
