// Login with Google or email + password through the leaze-api Worker (NEXT_PUBLIC_API_URL).
// The site and the API are different sites, so a cookie would be blocked as third-party:
// the Worker hands back a short-lived token (1 day) that lives in localStorage and goes out
// as a Bearer header. Anything that can run script on this site could read it, so never
// render user content as HTML (no dangerouslySetInnerHTML) and keep the CSP strict.

import { routes } from "./ui";

export const api = process.env.NEXT_PUBLIC_API_URL ?? "";
const tokenKey = "herba-auth-token";
const nextKey = "herba-login-next";

// email is null without an email login; google says whether a Google account is linked;
// joinedAt (ms) is null until signup is finished. suspension is set while an admin has suspended or banned the account.
export type Me = {
  id: string;
  name: string;
  email: string | null;
  intro: string;
  google: boolean;
  admin: boolean;
  adminOpen: boolean; // the admin console's access code was entered in this login (2 hours)
  signedUp: boolean;
  joinedAt: number | null;
  suspension: { until: number; permanent: boolean; reason: string } | null;
};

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
const siteUrl = (route: string) => `${location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${route}/`;
export function startLogin(next: string | null) {
  sessionStorage.setItem(nextKey, safeNext(next) ?? routes.community);
  location.href = `${api}/api/auth/google/start?return=${encodeURIComponent(siteUrl(routes.login))}`;
}

// Links Google to the signed-in member. Google sends the browser back to the member page with #linked=1 or #error=.
export async function startLink() {
  const { ticket } = await apiCall<{ ticket: string }>("/api/auth/google/link", { method: "POST" });
  location.href = `${api}/api/auth/google/start?return=${encodeURIComponent(siteUrl(routes.member))}&link=${ticket}`;
}

export function takeNext() {
  const next = sessionStorage.getItem(nextKey);
  sessionStorage.removeItem(nextKey);
  return safeNext(next) ?? routes.community;
}

export type Signup = { name: string; age: boolean; terms: boolean; privacy: boolean };

// Throws with `field` ("email" | "password" | "name" | "consent", or "") so a form can put the message under that input.
async function formCall(path: string, body: object) {
  const token = getToken();
  const response = await fetch(api + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  }).catch(() => null);
  if (!response) throw Object.assign(new Error("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요."), { field: "" });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error ?? "요청을 처리하지 못했어요."), { field: data.field ?? "" });
  return data;
}

// Finishes signup for a Google account (nickname and consents).
export const signup = (form: Signup) => formCall("/api/me/signup", form).then(() => {});

// Email accounts: signup and login both hand back the same kind of token as Google login.
export async function register(form: Signup & { email: string; password: string }) {
  setToken((await formCall("/api/auth/register", form)).token);
}
export async function emailLogin(email: string, password: string) {
  setToken((await formCall("/api/auth/login", { email, password })).token);
}

export const updateProfile = (profile: { name: string; intro: string }) =>
  apiCall("/api/me", { method: "PUT", body: JSON.stringify(profile) });
export const addEmailLogin = (email: string, password: string) => formCall("/api/me/email", { email, password });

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
