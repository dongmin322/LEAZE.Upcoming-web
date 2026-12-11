// Stories written with the write form. GitHub Pages has no server, so they live in this
// browser's localStorage; "mine" means "written in this browser", which is what decides
// whether a post shows edit and delete.

import { timeAgo } from "./pagination";
import { categories, type Post } from "./posts";

const storageKey = "herba-community-posts";
const postLimit = 50;

export type MyPost = Post & { mine: true; createdAt: number };
export type Draft = { category: Post["category"]; title: string; body: string; tags: string };

function fromDraft(draft: Draft, id: string, createdAt: number): MyPost {
  const body = draft.body
    .split(/\n\s*\n|\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return {
    mine: true,
    id,
    createdAt,
    author: "나",
    authorNote: "이 브라우저에서 쓴 이야기",
    time: timeAgo(createdAt),
    category: draft.category,
    title: draft.title.trim(),
    excerpt: body.join(" ").slice(0, 120),
    body,
    tags: draft.tags
      .split(/[\s,#]+/)
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 6),
    likes: 0,
    comments: 0,
    recentComments: [],
  };
}

// Stored data can be edited by anyone with the browser open, so keep only well-formed posts.
function isStored(value: unknown): value is { id: string; createdAt: number; draft: Draft } {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  const draft = item.draft as Record<string, unknown> | undefined;
  return (
    typeof item.id === "string" &&
    typeof item.createdAt === "number" &&
    !!draft &&
    categories.includes(draft.category as Post["category"]) &&
    draft.category !== "전체" &&
    typeof draft.title === "string" &&
    typeof draft.body === "string" &&
    typeof draft.tags === "string"
  );
}

function read() {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(value) ? value.filter(isStored).slice(0, postLimit) : [];
  } catch {
    return [];
  }
}

function write(items: ReturnType<typeof read>) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    throw new Error("브라우저 저장 공간이 부족해 저장하지 못했습니다.");
  }
}

// Newest first.
export function loadMyPosts(): MyPost[] {
  return read()
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(({ id, createdAt, draft }) => fromDraft(draft, id, createdAt));
}

export function loadDraft(id: string) {
  return read().find((item) => item.id === id)?.draft ?? null;
}

export function saveMyPost(draft: Draft, id?: string) {
  const items = read();
  const existing = items.find((item) => item.id === id);
  if (existing) {
    existing.draft = draft;
  } else {
    if (items.length >= postLimit) throw new Error("이 브라우저에 저장할 수 있는 이야기 수를 넘었어요.");
    items.push({ id: `my-${crypto.randomUUID()}`, createdAt: Date.now(), draft });
  }
  write(items);
}

export function deleteMyPost(id: string) {
  write(read().filter((item) => item.id !== id));
  localStorage.removeItem(`herba-community-comments:${id}`); // see [postId]/comments.tsx
}
