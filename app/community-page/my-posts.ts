// Stories written with the write form, stored by the leaze-api Worker (NEXT_PUBLIC_API_URL).
// Anyone can read them; writing needs Google login (../auth.ts), and "mine" means the
// signed-in account wrote the post, which decides whether edit and delete show.

import { apiCall, loadMe } from "../auth";
import { timeAgo } from "./pagination";
import { type Post } from "./posts";

export type MyPost = Post & { mine: boolean; createdAt: number };
export type Draft = { category: Post["category"]; title: string; body: string; tags: string };
type Stored = { id: string; author_id: string; author: string; created_at: number } & Draft;

function toPost(stored: Stored, meId: string | undefined): MyPost {
  const mine = stored.author_id === meId;
  const body = stored.body
    .split(/\n\s*\n|\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return {
    mine,
    id: stored.id,
    createdAt: stored.created_at,
    author: stored.author,
    authorNote: mine ? "내가 쓴 이야기" : "LEAZE 커뮤니티",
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

const postPath = (id: string) => `/api/posts/${encodeURIComponent(id)}`;

// Newest first.
export async function loadPosts(): Promise<MyPost[]> {
  const [stored, me] = await Promise.all([apiCall<Stored[]>("/api/posts"), loadMe()]);
  return stored.map((item) => toPost(item, me?.id));
}

export async function loadPost(id: string): Promise<MyPost | null> {
  const [stored, me] = await Promise.all([apiCall<Stored>(postPath(id)).catch(() => null), loadMe()]);
  return stored && toPost(stored, me?.id);
}

// Only the signed-in author's post fills the edit form.
export async function loadDraft(id: string): Promise<Draft | null> {
  const [stored, me] = await Promise.all([apiCall<Stored>(postPath(id)).catch(() => null), loadMe()]);
  if (!stored || !me || stored.author_id !== me.id) return null;
  return { category: stored.category, title: stored.title, body: stored.body, tags: stored.tags };
}

// Returns the post id.
export async function saveMyPost(draft: Draft, id?: string): Promise<string> {
  if (id) {
    await apiCall(postPath(id), { method: "PUT", body: JSON.stringify(draft) });
    return id;
  }
  return (await apiCall<{ id: string }>("/api/posts", { method: "POST", body: JSON.stringify(draft) })).id;
}

export async function deleteMyPost(id: string) {
  await apiCall(postPath(id), { method: "DELETE" });
  localStorage.removeItem(`herba-community-comments:${id}`); // see [postId]/comments.tsx
}
