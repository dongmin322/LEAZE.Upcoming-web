// Login with Google through the leaze-api Worker (NEXT_PUBLIC_API_URL).
// The site and the API are different sites, so a cookie would be blocked as third-party:
// the Worker hands back a short-lived token (1 day) that lives in localStorage and goes out
// as a Bearer header. Anything that can run script on this site could read it, so never
// render user content as HTML (no dangerouslySetInnerHTML) and keep the CSP strict.

import { routes } from "./ui";

const api = process.env.NEXT_PUBLIC_API_URL ?? "";
const tokenKey = "herba-auth-token";
const returnKey = "herba-login-return";

export type Me = { id: string; name: string };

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

// Sends the visitor to Google and, after login, back to the page they were on (see login-page).
export function startLogin() {
  sessionStorage.setItem(returnKey, location.pathname + location.search);
  const back = `${location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${routes.login}/`;
  location.href = `${api}/api/auth/google/start?return=${encodeURIComponent(back)}`;
}

// Only a same-site path is accepted, so the stored value cannot send anyone elsewhere.
export function takeReturnPath() {
  const path = sessionStorage.getItem(returnKey);
  sessionStorage.removeItem(returnKey);
  return path?.startsWith("/") && !path.startsWith("//") ? path : null;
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
