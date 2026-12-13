"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { loadMe, loginHref, type Me } from "../../auth";
import { Icon } from "../../ui";
import { addComment, deleteComment, loadComments, type ServerComment } from "../my-posts";
import { timeAgo } from "../pagination";
import { ReportButton } from "../parts";
import type { Comment } from "../posts";

const maxLength = 300;

// `recent` and `total` are a sample post's built-in comments; members' comments are stored by the Worker
// and everyone sees them. Writing needs login; the author or an admin can delete, anyone logged in can report.
export default function Comments({ postId, total, recent }: { postId: string; total: number; recent: Comment[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const [comments, setComments] = useState<ServerComment[]>([]);
  const [me, setMe] = useState<Me | null>(null);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);

  const refresh = () => loadComments(postId).then(setComments, () => setNotice("댓글을 불러오지 못했어요."));
  useEffect(() => {
    loadComments(postId).then(setComments, () => setNotice("댓글을 불러오지 못했어요."));
    loadMe().then((value) => setMe(value?.signedUp ? value : null));
  }, [postId]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    setSending(true);
    try {
      await addComment(postId, value.slice(0, maxLength));
      setText("");
      setNotice("");
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "댓글을 등록하지 못했어요.");
    }
    setSending(false);
  }

  return (
    <section className="cm-side-card cmd-comments" aria-labelledby="comments-title">
      <div className="cm-side-title">
        <h2 id="comments-title">
          <Icon name="message" size={18} />
          댓글 <span className="cmd-count">{total + comments.length}</span>
        </h2>
      </div>
      {total > recent.length && <p className="cmd-comments-note">예시 댓글은 최근 {recent.length}개를 보여드려요.</p>}
      <ul className="cmd-comment-list">
        {recent.map((comment, index) => (
          <li key={`sample-${index}`}>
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
        {comments.map((comment) => (
          <li key={comment.id}>
            <div className="cm-avatar" aria-hidden="true" />
            <div>
              <div className="cm-meta">
                <b>{comment.author}</b>
                <span>{timeAgo(comment.created_at)}</span>
                {me && (me.id === comment.author_id || me.adminOpen) ? (
                  <button
                    type="button"
                    className="cmd-report"
                    onClick={async () => {
                      if (!window.confirm("이 댓글을 삭제할까요?")) return;
                      await deleteComment(comment.id).then(refresh, (error: Error) => setNotice(error.message));
                    }}
                  >
                    삭제
                  </button>
                ) : (
                  me && <ReportButton kind="comment" targetId={comment.id} />
                )}
              </div>
              <p>{comment.body}</p>
            </div>
          </li>
        ))}
      </ul>
      {me ? (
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
              {text.length} / {maxLength} · {me.name}(으)로 등록돼요
            </span>
            <button type="submit" className="cm-button" disabled={!text.trim() || sending}>
              <Icon name="pen" size={14} />
              등록
            </button>
          </div>
        </form>
      ) : (
        <p className="cmd-comments-note">
          {/* location.search keeps ?id= on the member-post page. */}
          <button type="button" className="doc-inline-link" onClick={() => router.push(loginHref(pathname + location.search))}>
            로그인
          </button>
          하면 댓글을 남길 수 있어요.
        </p>
      )}
      {notice && (
        <p role="status" className="cmd-comments-note">
          {notice}
        </p>
      )}
    </section>
  );
}
