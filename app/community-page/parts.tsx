"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { asset, Icon } from "../ui";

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
