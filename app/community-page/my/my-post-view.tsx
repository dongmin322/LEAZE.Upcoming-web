"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { loadMe } from "../../auth";
import { Icon, routes } from "../../ui";
import Comments from "../[postId]/comments";
import { deleteMyPost, loadPost, type MyPost } from "../my-posts";
import { PostArticle } from "../parts";

export default function MyPostView() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  // undefined while loading, null when the server has no such post.
  const [post, setPost] = useState<MyPost | null | undefined>(undefined);
  const [error, setError] = useState("");
  // Admins may delete any post (moderation), but only the author edits it.
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    loadMe().then((me) => setAdmin(!!me?.adminOpen));
  }, []);
  useEffect(() => {
    if (id) loadPost(id).then(setPost);
    else setPost(null);
  }, [id]);

  if (post === undefined) return null;
  if (post === null)
    return (
      <div className="shell cmd-layout">
        <p className="cm-empty">
          찾을 수 없는 이야기예요. 삭제되었거나 서버에 연결하지 못했을 수 있어요.{" "}
          <Link href={routes.community} className="doc-inline-link">
            커뮤니티로 돌아가기
          </Link>
        </p>
      </div>
    );

  return (
    <div className="shell cmd-layout">
      <nav className="cmd-breadcrumb" aria-label="현재 위치">
        <Link href={routes.community}>커뮤니티</Link>
        <span aria-hidden="true">›</span>
        <span>{post.category}</span>
      </nav>

      <PostArticle
        post={post}
        actions={
          (post.mine || admin) && (
          <>
            {post.mine && (
              <Link href={`${routes.communityWrite}?edit=${post.id}`} className="cmd-action">
                <Icon name="pen" size={14} />
                수정
              </Link>
            )}
            <button
              type="button"
              className="cmd-action cmd-action-danger"
              onClick={async () => {
                if (!window.confirm("이 이야기를 삭제할까요? 삭제한 글은 되돌릴 수 없어요.")) return;
                try {
                  await deleteMyPost(post.id);
                  router.push(routes.community);
                } catch (reason) {
                  setError(reason instanceof Error ? reason.message : "삭제하지 못했어요.");
                }
              }}
            >
              <Icon name="close" size={14} />
              삭제
            </button>
          </>
          )
        }
      />

      {error && <p className="cm-empty" role="status">{error}</p>}

      <Comments postId={post.id} total={post.comments} recent={post.recentComments} />

      <aside className="cmd-aside">
        <Link href={routes.community} className="cm-button cmd-back">
          <Icon name="back" size={15} />
          목록으로
        </Link>
      </aside>
    </div>
  );
}
