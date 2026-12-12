"use client";

import { useEffect, useState, type FormEvent } from "react";
import { loadMe } from "../../auth";
import { Icon } from "../../ui";
import type { Comment } from "../posts";

const maxLength = 300;
const storageKey = (postId: string) => `herba-community-comments:${postId}`;

// Comments typed here stay in this browser only (the site has no server).
function loadLocal(postId: string): Comment[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey(postId)) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value
      .filter(
        (item): item is Comment =>
          !!item &&
          typeof item.author === "string" &&
          typeof item.time === "string" &&
          typeof item.text === "string",
      )
      .map((item) => ({ ...item, text: item.text.slice(0, maxLength) }))
      .slice(-50);
  } catch {
    return [];
  }
}

export default function Comments({
  postId,
  total,
  recent,
}: {
  postId: string;
  total: number;
  recent: Comment[];
}) {
  const [local, setLocal] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");

  // New comments carry the member's nickname; visitors who are not logged in are "나".
  const [author, setAuthor] = useState("나");
  useEffect(() => {
    setLocal(loadLocal(postId));
  }, [postId]);
  useEffect(() => {
    loadMe().then((me) => me?.signedUp && setAuthor(me.name));
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    const next = [...local, { author, time: "방금", text: value.slice(0, maxLength) }];
    try {
      localStorage.setItem(storageKey(postId), JSON.stringify(next));
      setNotice("");
    } catch {
      setNotice("브라우저 저장 공간이 부족해 이 화면에만 표시돼요.");
    }
    setLocal(next);
    setText("");
  }

  const shown = [...recent, ...local];

  return (
    <section className="cm-side-card cmd-comments" aria-labelledby="comments-title">
      <div className="cm-side-title">
        <h2 id="comments-title">
          <Icon name="message" size={18} />
          댓글 <span className="cmd-count">{total + local.length}</span>
        </h2>
      </div>
      {total > recent.length && (
        <p className="cmd-comments-note">최근 댓글 {recent.length}개를 보여드려요.</p>
      )}
      <ul className="cmd-comment-list">
        {shown.map((comment, index) => (
          <li key={`${comment.author}-${index}`}>
            <div className="cm-avatar" aria-hidden="true" />
            <div>
              <div className="cm-meta">
                <b>{comment.author}</b>
                <span>{comment.time}</span>
              </div>
              <p>{comment.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <form className="cmd-comment-form" onSubmit={submit}>
        <label htmlFor="comment-text" className="sr-only">
          댓글 쓰기
        </label>
        <textarea
          id="comment-text"
          value={text}
          maxLength={maxLength}
          rows={3}
          placeholder="따뜻한 이야기를 나눠 주세요."
          onChange={(event) => setText(event.target.value)}
        />
        <div className="cmd-form-bottom">
          <span>
            {text.length} / {maxLength} · 댓글은 이 브라우저에만 저장돼요
          </span>
          <button type="submit" className="cm-button" disabled={!text.trim()}>
            <Icon name="pen" size={14} />
            등록
          </button>
        </div>
        {notice && (
          <p role="status" className="cmd-comments-note">
            {notice}
          </p>
        )}
      </form>
    </section>
  );
}
