import type { InputHTMLAttributes, ReactNode } from "react";
import { asset } from "./ui";

// Shared frame for the login (ME-01-001) and signup (ME-01-002) screens: a watercolor backdrop
// (public/auth/<image>.jpg) behind a paper card. The header shows only the logo here (header.tsx).
export function AuthScreen({
  eyebrow,
  title,
  description,
  cardTitle,
  image,
  children,
}: {
  image: "login" | "signup";
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  cardTitle: string;
  children: ReactNode;
}) {
  return (
    <main className="auth-page" style={{ backgroundImage: `url(${asset(`/auth/${image}.jpg`)})` }}>
      <div className="auth-inner">
        <p className="eyebrow" lang="en">
          {eyebrow}
        </p>
        <h1 className="auth-title">{title}</h1>
        <p className="auth-description">{description}</p>
        <section className="auth-card" aria-labelledby="auth-card-title">
          <h2 id="auth-card-title">{cardTitle}</h2>
          {children}
        </section>
      </div>
    </main>
  );
}

// Google's "G" mark, which its sign-in branding asks buttons to show.
export function GoogleButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="auth-google" onClick={onClick} disabled={disabled}>
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      {label}
    </button>
  );
}

// A labelled input whose error sits right under it (화면 상태 정의: 입력 오류).
export function AuthField({
  label,
  error,
  id,
  ...input
}: { label: string; error?: string; id: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="auth-field">
      <span>{label}</span>
      <input {...input} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} />
      {error && (
        <small id={`${id}-error`} className="auth-error">
          {error}
        </small>
      )}
    </label>
  );
}
