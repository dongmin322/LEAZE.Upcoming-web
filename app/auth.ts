// Login with Google through the leaze-api Worker (NEXT_PUBLIC_API_URL).
// The site and the API are different sites, so a cookie would be blocked as third-party:
// the Worker hands back a short-lived token (1 day) that lives in localStorage and goes out
// as a Bearer header. Anything that can run script on this site could read it, so never
// render user content as HTML (no dangerouslySetInnerHTML) and keep the CSP strict.

import { routes } from "./ui";

const api = process.env.NEXT_PUBLIC_API_URL ?? "";
const tokenKey = "herba-auth-token";
const nextKey = "herba-login-next";

export type Me = { id: string; name: string; signedUp: boolean };

export const getToken = () => {
  try {
    return localStorage.getItem(tokenKey);
  } catch {
    return null;
  }
};
export const setToken = (token: string) => localStorage.setItem(tokenKey, token);
export const clearToken = () => localStorage.removeItem(tokenKey);

export async function apiCall<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  let response: Response;
  try {
    response = await fetch(api + path, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...init.headers,
      },
    });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
  }
  if (response.status === 401) clearToken(); // expired or logged out elsewhere
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "요청을 처리하지 못했어요.");
  return data as T;
}

// `next` is a site route (no base path) to come back to, e.g. "/community-page/write".
// Only a same-site path is accepted, so a crafted ?next= cannot send anyone elsewhere.
export const safeNext = (next: string | null | undefined) =>
  next?.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : null;

// Screens that need login send the visitor here (화면 상태 정의: 로그인 필요 → /login?next=).
export const loginHref = (next: string) => `${routes.login}?next=${encodeURIComponent(next)}`;
export const signupHref = (next: string) => `${routes.signup}?next=${encodeURIComponent(next)}`;

// Google login leaves the site, so `next` waits in sessionStorage until the Worker sends the browser back.
export function startLogin(next: string | null) {
  sessionStorage.setItem(nextKey, safeNext(next) ?? routes.community);
  const back = `${location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${routes.login}/`;
  location.href = `${api}/api/auth/google/start?return=${encodeURIComponent(back)}`;
}

export function takeNext() {
  const next = sessionStorage.getItem(nextKey);
  sessionStorage.removeItem(nextKey);
  return safeNext(next) ?? routes.community;
}

export type Signup = { name: string; age: boolean; terms: boolean; privacy: boolean };

// Throws with `field` ("name" | "consent") so the form can put the message under that input.
export async function signup(form: Signup) {
  const response = await fetch(`${api}/api/me/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken() ?? ""}` },
    body: JSON.stringify(form),
  }).catch(() => null);
  if (!response) throw Object.assign(new Error("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요."), { field: "" });
  if (response.ok) return;
  const data = await response.json().catch(() => ({}));
  throw Object.assign(new Error(data.error ?? "가입하지 못했어요."), { field: data.field ?? "" });
}

export async function loadMe(): Promise<Me | null> {
  if (!getToken()) return null;
  return apiCall<Me>("/api/me").catch(() => null);
}

export async function logout() {
  await apiCall("/api/auth/logout", { method: "POST" }).catch(() => {});
  clearToken();
}

export async function deleteAccount() {
  await apiCall("/api/me", { method: "DELETE" });
  clearToken();
}
