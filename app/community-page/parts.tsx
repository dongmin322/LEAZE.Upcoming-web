"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { loginHref } from "../auth";
import { asset, Icon, ImagePlaceholder } from "../ui";
import { loadReactions, report, toggleLike, type MyPost } from "./my-posts";
import type { Post } from "./posts";

// `likes` and `comments` are the post's base numbers (sample posts ship with some); members' likes and
// comments stored by the Worker are added on top. Liking needs login.
export function Reactions({ postId, likes, comments }: { postId: string; likes: number; comments: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const [server, setServer] = useState({ likes: 0, comments: 0, liked: false });
  useEffect(() => {
    loadReactions().then((all) =>
      setServer({ likes: all.likes[postId] ?? 0, comments: all.comments[postId] ?? 0, liked: all.liked.includes(postId) }),
    );
  }, [postId]);
  const total = likes + server.likes;
  return (
    <div className="cm-reactions">
      <button
        type="button"
        className="cm-like"
        aria-pressed={server.liked}
        aria-label={`좋아요 ${total}`}
        onClick={async (event) => {
          event.preventDefault(); // cards are links
          try {
            const liked = await toggleLike(postId);
            setServer((current) => ({ ...current, liked, likes: current.likes + (liked ? 1 : -1) }));
          } catch {
            router.push(loginHref(pathname + location.search));
          }
        }}
      >
        <Icon name="heart" size={16} />
        {total}
      </button>
      <span>
        <Icon name="message" size={15} />
        <span className="sr-only">댓글 </span>
        {comments + server.comments}
      </span>
    </div>
  );
}

// Files a report about a post or comment (needs login; the admin page lists reports).
export function ReportButton({ kind, targetId }: { kind: "post" | "comment"; targetId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [message, setMessage] = useState("");
  return (
    <>
      <button
        type="button"
        className="cmd-report"
        onClick={async () => {
          const result = await report(kind, targetId);
          if (result === "로그인이 필요해요." || result === "회원가입을 마쳐 주세요.") router.push(loginHref(pathname + location.search));
          else setMessage(result);
        }}
      >
        신고
      </button>
      {message && (
        <span role="status" className="cmd-report-status">
          {message}
        </span>
      )}
    </>
  );
}

export function PostMeta({ author, time, category }: { author: string; time: string; category: string }) {
  return (
    <div className="cm-meta">
      <b>{author}</b>
      <span>{time}</span>
      <span className="cm-meta-category">{category}</span>
    </div>
  );
}

export function SideTitle({
  id,
  children,
  more,
}: {
  id: string;
  children: ReactNode;
  more?: string;
}) {
  return (
    <div className="cm-side-title">
      <h2 id={id}>
        <Icon name="leaf" size={20} />
        {children}
      </h2>
      {more && <Link href={more}>더보기 ›</Link>}
    </div>
  );
}

// Illustration for a sample post: public/community/<post id>.jpg.
export function PostImage({ id, title, className = "" }: { id: string; title: string; className?: string }) {
  return (
    // Static export: next/image would not optimise these anyway (images.unoptimized).
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`post-photo ${className}`} src={asset(`/community/${id}.jpg`)} alt={`${title} 일러스트`} loading="lazy" decoding="async" />
  );
}

// A member's photo (served by the Worker), shown like the sample illustrations.
function MemberImage({ src, title, className = "" }: { src: string; title: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`post-photo ${className}`} src={src} alt={`${title} 사진`} loading="lazy" decoding="async" />;
}

// Sample posts have an illustration; members' posts show their photo, if they attached one.
export function PostVisual({ post, className = "" }: { post: Post | MyPost; className?: string }) {
  if (!("mine" in post)) return <PostImage id={post.id} title={post.title} className={className} />;
  return post.image ? (
    <MemberImage src={post.image} title={post.title} className={className} />
  ) : (
    <ImagePlaceholder label="이미지" className={className} />
  );
}

// The post itself on its own page; `actions` (edit/delete) only for the visitor's own posts.
export function PostArticle({ post, actions }: { post: Post | MyPost; actions?: ReactNode }) {
  return (
    <article className="cm-side-card cmd-article" aria-labelledby="post-title">
      <header className="cmd-head">
        <div className="cm-avatar cm-avatar-lg" aria-hidden="true" />
        <PostMeta {...post} />
        {actions && <div className="cmd-actions">{actions}</div>}
      </header>
      <h1 id="post-title">
        {post.title}
        <Icon name="leaf" size={24} />
      </h1>
      {/* A member's post without a photo skips the empty box. */}
      {!("mine" in post) ? (
        <div className="cmd-photo">
          <PostImage id={post.id} title={post.title} />
        </div>
      ) : (
        post.image && (
          <div className="cmd-photo">
            <MemberImage src={post.image} title={post.title} />
          </div>
        )
      )}
      <div className="cmd-body">
        {post.body.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      <div className="cm-featured-bottom">
        <ul className="cm-tags" aria-label="태그">
          {post.tags.map((tag) => (
            <li key={tag}>#{tag}</li>
          ))}
        </ul>
        <Reactions postId={post.id} likes={post.likes} comments={post.comments} />
      </div>
      <div className="cmd-report-row">
        <ReportButton kind="post" targetId={post.id} />
      </div>
      {!("mine" in post) && (
        <p className="cmd-temp-note">예시 이야기예요. 본문과 기존 댓글은 화면 구성을 위한 예시이고, 새 댓글과 좋아요는 실제로 저장돼요.</p>
      )}
    </article>
  );
}
