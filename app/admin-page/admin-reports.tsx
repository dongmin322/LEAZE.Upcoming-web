"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiCall } from "../auth";
import { deleteComment, deleteMyPost } from "../community-page/my-posts";
import { timeAgo } from "../community-page/pagination";
import { SideTitle } from "../community-page/parts";
import { postLink, sampleIds } from "./admin-links";

type Report = {
  id: string;
  kind: "post" | "comment";
  target_id: string;
  reason: string;
  created_at: number;
  reporter: string;
  preview: string | null; // null once the post or comment is gone, or for a sample post
  comment_post_id: string | null;
};
type Inquiry = { id: string; topic: string; email: string; title: string; body: string; created_at: number };

// Reports on posts and comments, and contact-form inquiries.
export default function AdminReports({ say }: { say: (message: string) => void }) {
  const [reports, setReports] = useState<Report[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  const refresh = () =>
    Promise.all([apiCall<Report[]>("/api/admin/reports"), apiCall<Inquiry[]>("/api/admin/inquiries")]).then(
      ([nextReports, nextInquiries]) => {
        setReports(nextReports);
        setInquiries(nextInquiries);
      },
      (error: Error) => say(error.message),
    );
  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const act = (work: Promise<unknown>, done: string) =>
    work.then(
      () => {
        say(done);
        return refresh();
      },
      (error: Error) => say(error.message),
    );

  return (
    <>
      <section className="cm-side-card" aria-labelledby="admin-reports-title">
        <SideTitle id="admin-reports-title">신고 {reports.length}건</SideTitle>
        {reports.length === 0 && <p className="mb-empty">들어온 신고가 없어요.</p>}
        <ul className="admin-list">
          {reports.map((item) => {
            const postId = item.kind === "post" ? item.target_id : item.comment_post_id;
            return (
              <li key={item.id}>
                <p>
                  <span className="hp-tag">{item.kind === "post" ? "글" : "댓글"}</span>{" "}
                  {postId ? <Link href={postLink(postId)}>{item.preview ?? "(예시 글)"}</Link> : "(이미 삭제됨)"}
                </p>
                <p className="mb-caption">
                  사유: {item.reason} · 신고한 사람 {item.reporter} · {timeAgo(item.created_at)}
                </p>
                <div className="login-actions">
                  {item.preview && !(item.kind === "post" && sampleIds.has(item.target_id)) && (
                    <button
                      type="button"
                      className="cmd-action cmd-action-danger"
                      onClick={() => {
                        if (!window.confirm("신고된 내용을 삭제할까요? 되돌릴 수 없어요.")) return;
                        const work = item.kind === "post" ? deleteMyPost(item.target_id) : deleteComment(item.target_id);
                        act(work.then(() => apiCall(`/api/admin/reports/${item.id}`, { method: "DELETE" })), "삭제했어요.");
                      }}
                    >
                      내용 삭제
                    </button>
                  )}
                  <button
                    type="button"
                    className="cmd-action"
                    onClick={() => act(apiCall(`/api/admin/reports/${item.id}`, { method: "DELETE" }), "신고를 닫았어요.")}
                  >
                    신고 닫기
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="cm-side-card" aria-labelledby="admin-inquiries-title">
        <SideTitle id="admin-inquiries-title">문의 {inquiries.length}건</SideTitle>
        {inquiries.length === 0 && <p className="mb-empty">들어온 문의가 없어요.</p>}
        <ul className="admin-list">
          {inquiries.map((item) => (
            <li key={item.id}>
              <p>
                <span className="hp-tag">{item.topic}</span> <b>{item.title}</b>
              </p>
              <p className="admin-body">{item.body}</p>
              <p className="mb-caption">
                {item.email} · {timeAgo(item.created_at)}
              </p>
              <div className="login-actions">
                <a className="cmd-action" href={`mailto:${item.email}?subject=${encodeURIComponent(`[LEAZE] ${item.title}`)}`}>
                  메일로 답변
                </a>
                <button
                  type="button"
                  className="cmd-action"
                  onClick={() => {
                    if (window.confirm("답변을 마친 문의를 삭제할까요?"))
                      act(apiCall(`/api/admin/inquiries/${item.id}`, { method: "DELETE" }), "문의를 삭제했어요.");
                  }}
                >
                  처리 완료 (삭제)
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
