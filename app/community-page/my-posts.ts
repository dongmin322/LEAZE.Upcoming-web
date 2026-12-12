// Stories written with the write form, stored by the leaze-api Worker (NEXT_PUBLIC_API_URL).
// Writing needs no login: the server answers each new post with an edit key, which this browser
// keeps in localStorage. "mine" means "this browser holds the key", which decides edit and delete.

import { timeAgo } from "./pagination";
import { type Post } from "./posts";

const api = process.env.NEXT_PUBLIC_API_URL ?? "";
const keysStorage = "herba-community-keys";

export type MyPost = Post & { mine: boolean; createdAt: number };
export type Draft = { category: Post["category"]; title: string; body: string; tags: string };
type Stored = { id: string; created_at: number } & Draft;

function readKeys(): Record<string, string> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(keysStorage) ?? "{}");
    return value && typeof value === "object" ? (value as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function writeKeys(keys: Record<string, string>) {
  try {
    localStorage.setItem(keysStorage, JSON.stringify(keys));
  } catch {
    throw new Error("브라우저 저장 공간이 부족해 수정 열쇠를 저장하지 못했습니다.");
  }
}

function toPost(stored: Stored, keys: Record<string, string>): MyPost {
  const mine = stored.id in keys;
  const body = stored.body
    .split(/\n\s*\n|\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return {
    mine,
    id: stored.id,
    createdAt: stored.created_at,
    author: mine ? "나" : "이웃",
    authorNote: mine ? "이 브라우저에서 쓴 이야기" : "LEAZE 커뮤니티",
    time: timeAgo(stored.created_at),
    category: stored.category,
    title: stored.title,
    excerpt: body.join(" ").slice(0, 120),
    body,
    tags: stored.tags
      .split(/[\s,#]+/)
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 6),
    likes: 0,
    comments: 0,
    recentComments: [],
  };
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(api + path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new Error("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "요청을 처리하지 못했어요.");
  return data as T;
}

const auth = (id: string) => ({ Authorization: `Bearer ${readKeys()[id] ?? ""}` });

// Newest first.
export async function loadPosts(): Promise<MyPost[]> {
  const keys = readKeys();
  return (await call<Stored[]>("/api/posts")).map((stored) => toPost(stored, keys));
}

export async function loadPost(id: string): Promise<MyPost | null> {
  try {
    return toPost(await call<Stored>(`/api/posts/${encodeURIComponent(id)}`), readKeys());
  } catch {
    return null;
  }
}

// Only a post this browser can edit fills the form.
export async function loadDraft(id: string): Promise<Draft | null> {
  if (!(id in readKeys())) return null;
  const post = await call<Stored>(`/api/posts/${encodeURIComponent(id)}`).catch(() => null);
  return post && { category: post.category, title: post.title, body: post.body, tags: post.tags };
}

// Returns the post id.
export async function saveMyPost(draft: Draft, id?: string): Promise<string> {
  if (id) {
    await call(`/api/posts/${encodeURIComponent(id)}`, { method: "PUT", headers: auth(id), body: JSON.stringify(draft) });
    return id;
  }
  const created = await call<{ id: string; editKey: string }>("/api/posts", { method: "POST", body: JSON.stringify(draft) });
  writeKeys({ ...readKeys(), [created.id]: created.editKey });
  return created.id;
}

export async function deleteMyPost(id: string) {
  await call(`/api/posts/${encodeURIComponent(id)}`, { method: "DELETE", headers: auth(id) });
  const { [id]: _removed, ...rest } = readKeys();
  writeKeys(rest);
  localStorage.removeItem(`herba-community-comments:${id}`); // see [postId]/comments.tsx
}
