// Stories written with the write form, stored by the leaze-api Worker (NEXT_PUBLIC_API_URL).
// Anyone can read them; writing needs login (../auth.ts), and "mine" means the
// signed-in account wrote the post, which decides whether edit and delete show.

import { api, apiCall, loadMe } from "../auth";
import { readPhoto } from "../recipe-page/library";
import { timeAgo } from "./pagination";
import { type Post } from "./posts";

export type MyPost = Post & { mine: boolean; createdAt: number; image: string | null };
export type Draft = { category: Post["category"]; title: string; body: string; tags: string; image_id: string | null };
type Stored = { id: string; author_id: string; author: string; author_intro: string; created_at: number } & Draft;

export const imageUrl = (id: string) => `${api}/api/images/${encodeURIComponent(id)}`;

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
    authorNote: stored.author_intro || (mine ? "내가 쓴 이야기" : "LEAZE 커뮤니티"),
    image: stored.image_id && imageUrl(stored.image_id),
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
  return { category: stored.category, title: stored.title, body: stored.body, tags: stored.tags, image_id: stored.image_id };
}

// Returns the post id.
export async function saveMyPost(draft: Draft, id?: string): Promise<string> {
  if (id) {
    await apiCall(postPath(id), { method: "PUT", body: JSON.stringify(draft) });
    return id;
  }
  return (await apiCall<{ id: string }>("/api/posts", { method: "POST", body: JSON.stringify(draft) })).id;
}

// The author, or an admin, deletes a post (comments and likes go with it).
export async function deleteMyPost(id: string) {
  await apiCall(postPath(id), { method: "DELETE" });
}

// Downscaled in the browser (same as 서재 covers), then stored by the Worker. Returns the image id.
export async function uploadImage(file: File) {
  const data = await readPhoto(file);
  return (await apiCall<{ id: string }>("/api/images", { method: "POST", body: JSON.stringify({ data }) })).id;
}

// ---- Comments, likes, reports: for server posts and the static sample posts alike ----
export type ServerComment = { id: string; author_id: string; author: string; created_at: number; body: string };

export const loadComments = (postId: string) => apiCall<ServerComment[]>(`${postPath(postId)}/comments`);
export const addComment = (postId: string, body: string) =>
  apiCall(`${postPath(postId)}/comments`, { method: "POST", body: JSON.stringify({ body }) });
export const deleteComment = (id: string) => apiCall(`/api/comments/${encodeURIComponent(id)}`, { method: "DELETE" });

type Reactions = { likes: Record<string, number>; comments: Record<string, number>; liked: string[] };
let reactions: Promise<Reactions> | null = null;
// One request per page for every card's counts; a failed request just shows the base numbers.
export function loadReactions() {
  reactions ??= apiCall<Reactions>("/api/reactions").catch(() => ({ likes: {}, comments: {}, liked: [] }));
  return reactions;
}
export const toggleLike = (postId: string) =>
  apiCall<{ liked: boolean }>(`${postPath(postId)}/like`, { method: "POST" }).then(({ liked }) => liked);

// Asks for a reason and files the report; returns the message to show.
export async function report(kind: "post" | "comment", targetId: string) {
  const reason = window.prompt("신고 사유를 적어 주세요. (200자 이내)")?.trim();
  if (!reason) return "";
  try {
    await apiCall("/api/reports", { method: "POST", body: JSON.stringify({ kind, target_id: targetId, reason: reason.slice(0, 200) }) });
    return "신고가 접수됐어요. 확인 후 처리할게요.";
  } catch (error) {
    return error instanceof Error ? error.message : "신고하지 못했어요.";
  }
}
