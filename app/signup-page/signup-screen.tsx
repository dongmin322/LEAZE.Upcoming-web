"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthField, GoogleButton } from "../auth-screen";
import { loadMe, loginHref, register, safeNext, signup, startLogin, type Me } from "../auth";
import { Icon, routes } from "../ui";

const consents = [
  { key: "age", label: "(필수) 만 14세 이상입니다." },
  { key: "terms", label: "(필수) 이용약관에 동의합니다.", href: routes.terms },
  { key: "privacy", label: "(필수) 개인정보 수집 및 이용에 동의합니다.", href: routes.privacy },
] as const;
type ConsentKey = (typeof consents)[number]["key"];
type Errors = Partial<Record<"email" | "password" | "confirm" | "name" | "consent" | "form", string>>;

// Same rules as the Worker (leaze-api src/index.js), checked here first so errors show without a round trip.
const emailOk = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const passwordOk = (password: string) => /^(?=.*[A-Za-z])(?=.*\d)\S{8,64}$/.test(password);
const nameOk = (name: string) => /^[\p{L}\p{N}_ ]{2,12}$/u.test(name);

export default function SignupScreen() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next")) ?? routes.community;
  // undefined while checking login.
  const [me, setMe] = useState<Me | null>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState<Record<ConsentKey, boolean>>({ age: false, terms: false, privacy: false });
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadMe().then((value) => {
      if (value?.signedUp) router.replace(next);
      else setMe(value);
    });
  }, [next, router]);

  if (me === undefined) return null;

  // Not logged in: sign up with email in this one form, or with Google (which then comes back for the
  // nickname and consents only, because a Google account is already logged in).
  const byEmail = !me;
  const allAgreed = consents.every(({ key }) => agreed[key]);

  return (
    <div className="auth-body">
      {byEmail ? (
        <>
          <GoogleButton label="구글 계정으로 시작하기" onClick={() => startLogin(next)} />
          <p className="auth-or">또는 이메일로 가입</p>
        </>
      ) : (
        <ol className="auth-steps">
          <li>구글 계정 확인</li>
          <li aria-current="step">닉네임·약관 동의</li>
        </ol>
      )}
      <form
        className="auth-body"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          const trimmed = name.trim();
          const found: Errors = {
            name: nameOk(trimmed) ? undefined : "닉네임은 2~12자의 한글·영문·숫자로 적어 주세요.",
            consent: allAgreed ? undefined : "필수 항목에 모두 동의해 주세요.",
          };
          if (byEmail) {
            found.email = emailOk(email.trim()) ? undefined : "이메일 주소를 확인해 주세요.";
            found.password = passwordOk(password) ? undefined : "비밀번호는 영문과 숫자를 섞어 8~64자로 적어 주세요.";
            found.confirm = password === confirm ? undefined : "비밀번호가 서로 달라요.";
          }
          setErrors(found);
          if (Object.values(found).some(Boolean)) return;
          setSaving(true);
          try {
            if (byEmail) await register({ email, password, name: trimmed, ...agreed });
            else await signup({ name: trimmed, ...agreed });
            router.replace(next);
          } catch (reason) {
            const { message, field } = reason as Error & { field: string };
            setErrors({ [["email", "password", "name", "consent"].includes(field) ? field : "form"]: message });
            setSaving(false);
          }
        }}
      >
        {byEmail && (
          <>
            <AuthField id="signup-email" label="이메일" type="email" value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} autoComplete="email" placeholder="example@email.com" />
            <AuthField id="signup-password" label="비밀번호" type="password" value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} autoComplete="new-password" maxLength={64} placeholder="영문과 숫자를 섞어 8자 이상" />
            <AuthField id="signup-confirm" label="비밀번호 확인" type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} error={errors.confirm} autoComplete="new-password" maxLength={64} />
          </>
        )}
        <AuthField id="signup-name" label="닉네임" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} maxLength={12} autoComplete="nickname" placeholder="다른 사용자에게 표시되는 이름을 입력해주세요." />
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
        {byEmail && <p className="auth-note">비밀번호 찾기는 아직 없어요. 비밀번호를 잊지 않게 보관해 주세요.</p>}
        <button type="submit" className="auth-submit" disabled={saving}>
          가입 완료
          <Icon name="arrow" size={15} />
        </button>
      </form>
      {byEmail && (
        <p className="auth-switch">
          이미 계정이 있으신가요?{" "}
          <Link href={loginHref(next)}>
            로그인 하기
            <Icon name="arrow" size={14} />
          </Link>
        </p>
      )}
    </div>
  );
}
