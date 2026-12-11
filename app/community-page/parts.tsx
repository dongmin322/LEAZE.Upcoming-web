"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { asset, Icon, ImagePlaceholder } from "../ui";
import type { Post } from "./posts";

export function Reactions({ likes, comments }: { likes: number; comments: number }) {
  const [liked, setLiked] = useState(false);
  return (
    <div className="cm-reactions">
      <button
        type="button"
        className="cm-like"
        aria-pressed={liked}
        aria-label={`좋아요 ${likes + (liked ? 1 : 0)}`}
        onClick={() => setLiked(!liked)}
      >
        <Icon name="heart" size={16} />
        {likes + (liked ? 1 : 0)}
      </button>
      <span>
        <Icon name="message" size={15} />
        <span className="sr-only">댓글 </span>
        {comments}
      </span>
    </div>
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

// Sample posts have an illustration; posts written in this browser have no photo yet.
export function PostVisual({ post, className = "" }: { post: Post; className?: string }) {
  return "mine" in post ? (
    <ImagePlaceholder label="이미지" className={className} />
  ) : (
    <PostImage id={post.id} title={post.title} className={className} />
  );
}

// The post itself on its own page; `actions` (edit/delete) only for the visitor's own posts.
export function PostArticle({ post, actions }: { post: Post; actions?: ReactNode }) {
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
      {/* Posts written in this browser have no photo yet: skip the empty box. */}
      {!("mine" in post) && (
        <div className="cmd-photo">
          <PostImage id={post.id} title={post.title} />
        </div>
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
        <Reactions likes={post.likes} comments={post.comments} />
      </div>
      {!("mine" in post) && (
        <p className="cmd-temp-note">임시 페이지예요. 본문과 댓글은 화면 구성을 위한 예시 내용입니다.</p>
      )}
    </article>
  );
}
