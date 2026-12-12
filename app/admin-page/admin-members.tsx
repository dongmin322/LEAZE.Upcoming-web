"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { apiCall } from "../auth";
import { timeAgo } from "../community-page/pagination";
import { SideTitle } from "../community-page/parts";
import { dateText, postLink } from "./admin-links";

type Member = {
  id: string;
  name: string;
  email: string | null;
  google: number;
  is_admin: number;
  agreed_at: number | null;
  created_at: number;
  suspended_until: number | null;
  suspend_reason: string;
  posts: number;
  comments: number;
  warnings: number;
  reported: number;
};
type Sanction = { id: string; kind: "warning" | "suspend" | "ban" | "lift"; reason: string; until: number | null; created_at: number; admin: string | null };
type Detail = {
  member: Member & { intro: string };
  sanctions: Sanction[];
  posts: { id: string; title: string; created_at: number }[];
  comments: { id: string; post_id: string; body: string; created_at: number }[];
};

const banned = 8640000000000000;
const kindLabel = { warning: "경고", suspend: "기간 정지", ban: "영구 정지", lift: "정지 해제" };

function state(member: Member) {
  if (member.is_admin) return "관리자";
  if (!member.agreed_at) return "가입 미완료";
  if ((member.suspended_until ?? 0) > Date.now())
    return member.suspended_until! >= banned ? "영구 정지" : `${dateText(member.suspended_until!)}까지 정지`;
  return "정상";
}
const loginKind = (member: Member) => [member.email && "이메일", member.google && "구글"].filter(Boolean).join("·") || "-";

export default function AdminMembers({ say }: { say: (message: string) => void }) {
  const [query, setQuery] = useState("");
  const [members, setMembers] = useState<Member[]>();
  const [detail, setDetail] = useState<Detail>();

  const search = useCallback(
    (q: string) => apiCall<Member[]>(`/api/admin/users?q=${encodeURIComponent(q)}`).then(setMembers, (error: Error) => say(error.message)),
    [say],
  );
  const open = (id: string) =>
    apiCall<Detail>(`/api/admin/users/${encodeURIComponent(id)}`).then(setDetail, (error: Error) => say(error.message));
  useEffect(() => {
    search("");
  }, [search]);

  return (
    <div className="ac-split">
      <section className="cm-side-card" aria-labelledby="ac-members-title">
        <SideTitle id="ac-members-title">회원 {members ? `${members.length}명` : ""}</SideTitle>
        <form
          className="ac-toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            search(query.trim());
          }}
        >
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="닉네임 또는 이메일"
            aria-label="회원 검색"
          />
          <button type="submit" className="cmd-action">
            찾기
          </button>
        </form>
        <div className="ac-table">
          <table>
            <thead>
              <tr>
                <th>닉네임</th>
                <th>로그인</th>
                <th>가입</th>
                <th>글·댓글</th>
                <th>신고받음</th>
                <th>경고</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {members?.map((member) => (
                <tr key={member.id} aria-selected={detail?.member.id === member.id}>
                  <td>
                    <button type="button" className="ac-link" onClick={() => open(member.id)}>
                      {member.name}
                    </button>
                  </td>
                  <td>{loginKind(member)}</td>
                  <td>{dateText(member.agreed_at ?? member.created_at)}</td>
                  <td>
                    {member.posts} · {member.comments}
                  </td>
                  <td>{member.reported}</td>
                  <td>{member.warnings}</td>
                  <td>{state(member)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {members?.length === 0 && <p className="mb-empty">맞는 회원이 없어요.</p>}
        </div>
      </section>

      {detail ? (
        <MemberDetail
          detail={detail}
          onDone={(message) => {
            say(message);
            open(detail.member.id);
            search(query.trim());
          }}
          say={say}
        />
      ) : (
        <section className="cm-side-card ac-empty-detail">
          <p className="mb-empty">회원 이름을 누르면 활동 기록과 제재 메뉴가 열려요.</p>
        </section>
      )}
    </div>
  );
}

function MemberDetail({ detail, onDone, say }: { detail: Detail; onDone: (message: string) => void; say: (message: string) => void }) {
  const { member } = detail;
  const [kind, setKind] = useState<Sanction["kind"]>("warning");
  const [pending, setPending] = useState(false);

  return (
    <section className="cm-side-card" aria-labelledby="ac-member-title">
      <SideTitle id="ac-member-title">{member.name}</SideTitle>
      <dl className="ac-facts">
        <div>
          <dt>상태</dt>
          <dd>{state(member)}</dd>
        </div>
        {member.suspend_reason && (member.suspended_until ?? 0) > Date.now() && (
          <div>
            <dt>정지 사유</dt>
            <dd>{member.suspend_reason}</dd>
          </div>
        )}
        <div>
          <dt>이메일</dt>
          <dd>{member.email ?? "-"}</dd>
        </div>
        <div>
          <dt>구글 연결</dt>
          <dd>{member.google ? "연결됨" : "없음"}</dd>
        </div>
        <div>
          <dt>가입</dt>
          <dd>{member.agreed_at ? dateText(member.agreed_at) : "가입 미완료"}</dd>
        </div>
        {member.intro && (
          <div>
            <dt>소개</dt>
            <dd>{member.intro}</dd>
          </div>
        )}
      </dl>

      {!member.is_admin && (
        <form
          className="hp-form ac-sanction"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const label = kindLabel[kind];
            if (!window.confirm(`${member.name}님에게 '${label}'을(를) 적용할까요?`)) return;
            setPending(true);
            try {
              await apiCall(`/api/admin/users/${encodeURIComponent(member.id)}/sanctions`, {
                method: "POST",
                body: JSON.stringify({ kind, reason: String(form.get("reason")).trim(), days: Number(form.get("days")) }),
              });
              onDone(`${member.name}님에게 ${label}을(를) 적용했어요.`);
            } catch (error) {
              say(error instanceof Error ? error.message : "제재하지 못했어요.");
            }
            setPending(false);
          }}
        >
          <label>
            <span>제재 종류</span>
            <select value={kind} onChange={(event) => setKind(event.target.value as Sanction["kind"])}>
              <option value="warning">경고 (기록만)</option>
              <option value="suspend">기간 정지</option>
              <option value="ban">영구 정지</option>
              <option value="lift">정지 해제</option>
            </select>
          </label>
          {kind === "suspend" && (
            <label>
              <span>정지 기간 (일)</span>
              <input name="days" type="number" min={1} max={365} defaultValue={7} required />
            </label>
          )}
          <label>
            <span>사유 (회원에게 보여요)</span>
            <input name="reason" required maxLength={200} placeholder="예: 광고성 글 반복 게시" />
          </label>
          <p className="mb-caption">정지된 회원은 글·댓글·좋아요·신고·사진 올리기·프로필 수정을 할 수 없고, 읽기와 서재는 그대로 쓸 수 있어요.</p>
          <div className="login-actions">
            <button type="submit" className="cmd-action cmd-action-danger" disabled={pending}>
              적용
            </button>
          </div>
        </form>
      )}

      <h3 className="ac-sub">제재 기록 {detail.sanctions.length}건</h3>
      {detail.sanctions.length === 0 && <p className="mb-empty">기록이 없어요.</p>}
      <ul className="admin-list">
        {detail.sanctions.map((item) => (
          <li key={item.id}>
            <p>
              <span className="hp-tag">{kindLabel[item.kind]}</span> {item.reason}
            </p>
            <p className="mb-caption">
              {dateText(item.created_at)} · {item.admin ?? "(삭제된 관리자)"}
              {item.kind === "suspend" && item.until && ` · ${dateText(item.until)}까지`}
            </p>
          </li>
        ))}
      </ul>

      <h3 className="ac-sub">최근 글 {member.posts}개</h3>
      <ul className="ac-activity">
        {detail.posts.map((post) => (
          <li key={post.id}>
            <Link href={postLink(post.id)}>{post.title}</Link> <span>{timeAgo(post.created_at)}</span>
          </li>
        ))}
      </ul>
      <h3 className="ac-sub">최근 댓글 {member.comments}개</h3>
      <ul className="ac-activity">
        {detail.comments.map((comment) => (
          <li key={comment.id}>
            <Link href={postLink(comment.post_id)}>{comment.body}</Link> <span>{timeAgo(comment.created_at)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
