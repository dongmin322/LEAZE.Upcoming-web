"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addEmailLogin, apiCall, loadMe, startLink, updateProfile, type Me } from "../auth";
import { loadPosts, loadReactions, type MyPost } from "../community-page/my-posts";
import { timeAgo } from "../community-page/pagination";
import { SideTitle } from "../community-page/parts";
import { allPosts } from "../community-page/posts";
import { plants } from "../recipe-page/blend-data";
import type { LibraryNote } from "../recipe-page/blending";
import { loadNotes, syncLibrary } from "../recipe-page/library";
import { Icon, routes } from "../ui";

// Signed-in members see their own profile, stories, comments and likes, and can edit the profile and link
// a second login (email or Google). Visitors who are not logged in see this SAMPLE MEMBER, one of the
// community's sample authors. Recipe numbers are always real (saved notes, synced for members).
const sample = {
  name: "초록서랍",
  intro: "식물과 함께하는 평범한 하루",
  joined: "2025.12.06",
  email: "green•••@example.com",
};

const day = (ms: number | null) => {
  if (!ms) return "";
  const date = new Date(ms);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
};

type MyComment = { id: string; post_id: string; body: string; created_at: number };
const sampleIds = new Set(allPosts.map((post) => post.id));
const postLink = (id: string) =>
  sampleIds.has(id) ? `${routes.community}/${id}` : `${routes.communityMine}?id=${encodeURIComponent(id)}`;

const notifications = ["내 글에 댓글이 달리면 알림", "이웃이 새 레시피를 공유하면 알림", "이벤트·소식 메일 받기"];

export default function MemberDashboard() {
  // Saved notes live in localStorage (recipe-page/library.ts), so read them after mount.
  const [notes, setNotes] = useState<LibraryNote[] | null>(null);
  // undefined while checking login; null = not logged in (or signup unfinished): show the sample.
  const [me, setMe] = useState<Me | null>();
  const [stories, setStories] = useState<MyPost[]>([]);
  const [comments, setComments] = useState<MyComment[]>([]);
  const [likesOf, setLikesOf] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(false);
  const [addingEmail, setAddingEmail] = useState(false);

  const refreshMe = () =>
    loadMe().then((value) => {
      const member = value?.signedUp ? value : null;
      setMe(member);
      return member;
    });
  useEffect(() => {
    // Back from linking Google: #linked=1 or #error=...; read once and clear it from the address bar.
    const hash = new URLSearchParams(location.hash.slice(1));
    if (hash.has("linked") || hash.has("error")) {
      setNotice(hash.get("error") ?? "구글 계정을 연결했어요. 이제 구글로도 로그인할 수 있어요.");
      history.replaceState(null, "", location.pathname);
    }
    setNotes(loadNotes().filter((note) => note.saved));
    refreshMe().then((member) => {
      if (!member) return;
      syncLibrary().then(() => setNotes(loadNotes().filter((note) => note.saved)));
      loadPosts().then((posts) => setStories(posts.filter((post) => post.mine)), () => {});
      apiCall<MyComment[]>("/api/me/comments").then(setComments, () => {});
      loadReactions().then((all) => setLikesOf(all.likes));
    });
  }, []);
  if (me === undefined) return null; // no flash of the sample member before the real one

  const member = me
    ? { name: me.name, intro: me.intro, joined: day(me.joinedAt), email: me.email ?? "없음 (구글로 로그인)" }
    : sample;
  const myPosts = me
    ? stories.map((post) => ({ ...post, likes: likesOf[post.id] ?? 0, href: postLink(post.id) }))
    : allPosts.filter((post) => post.author === member.name).map((post) => ({ ...post, href: postLink(post.id) }));
  const myComments = me
    ? comments.map((comment) => ({ key: comment.id, href: postLink(comment.post_id), text: comment.body, time: timeAgo(comment.created_at) }))
    : allPosts.flatMap((post) =>
        post.recentComments
          .filter((comment) => comment.author === member.name)
          .map((comment) => ({ key: `${post.id}-${comment.time}`, href: postLink(post.id), text: comment.text, time: comment.time })),
      );
  const likes = myPosts.reduce((sum, post) => sum + post.likes, 0);

  const counts = new Map<string, number>();
  for (const id of (notes ?? []).flatMap((note) => note.plantIds)) counts.set(id, (counts.get(id) ?? 0) + 1);
  const topPlants = [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => ({ name: plants.find((plant) => plant.id === id)?.name ?? id, count }));
  const topMax = Math.max(1, ...topPlants.map(({ count }) => count));

  const kpis = [
    { label: "저장한 레시피", value: notes?.length ?? "—", unit: "개", href: routes.library },
    { label: "함께한 원물", value: notes ? counts.size : "—", unit: "종", href: routes.library },
    { label: "작성한 이야기", value: myPosts.length, unit: "편", href: routes.community },
    { label: "받은 좋아요", value: likes, unit: "개", href: routes.community },
  ];

  return (
    <div className="shell mb-content">
      {!me && (
        <p className="doc-draft mb-notice" role="note">
          <b>예시 회원</b> 아래 대시보드는 예시 회원의 모습이에요. 로그인하면 내 닉네임과 이야기로 바뀌어요. 레시피 수치는 이
          브라우저에 저장된 실제 기록이에요.
        </p>
      )}

      {me?.suspension && (
        <p className="doc-draft mb-notice" role="note">
          <b>{me.suspension.permanent ? "이용 정지" : "활동 정지"}</b>{" "}
          {me.suspension.permanent
            ? "이 계정은 커뮤니티 이용이 영구 정지됐어요."
            : `${new Date(me.suspension.until).toLocaleDateString("ko-KR")}까지 글·댓글·좋아요를 쓸 수 없어요.`}
          {me.suspension.reason && ` 사유: ${me.suspension.reason}`} 이의가 있으면 문의하기로 알려 주세요.
        </p>
      )}

      {notice && (
        <p className="doc-draft mb-notice" role="status">
          {notice}
        </p>
      )}

      <section className="cm-side-card mb-profile" aria-labelledby="member-name">
        <div className="cm-avatar mb-avatar" aria-hidden="true" />
        {me && editing ? (
          <form
            className="mb-profile-form"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              try {
                await updateProfile({ name: String(form.get("name")).trim(), intro: String(form.get("intro")).trim() });
                await refreshMe();
                setEditing(false);
                setNotice("프로필을 바꿨어요. 내가 쓴 이야기와 댓글에도 새 닉네임이 보여요.");
              } catch (error) {
                setNotice(error instanceof Error ? error.message : "프로필을 바꾸지 못했어요.");
              }
            }}
          >
            <label>
              <span>닉네임</span>
              <input name="name" defaultValue={me.name} required minLength={2} maxLength={12} autoComplete="nickname" />
            </label>
            <label>
              <span>한 줄 소개</span>
              <input name="intro" defaultValue={me.intro} maxLength={40} placeholder="예: 식물과 함께하는 평범한 하루" />
            </label>
            <div className="login-actions">
              <button type="submit" className="cmd-action">
                저장
              </button>
              <button type="button" className="cmd-action" onClick={() => setEditing(false)}>
                취소
              </button>
            </div>
          </form>
        ) : (
          <div>
            <h2 id="member-name">{member.name}</h2>
            {member.intro && <p>{member.intro}</p>}
            <span className="mb-joined">가입일 {member.joined}</span>
          </div>
        )}
        {!editing && (
          <button type="button" className="mb-edit" disabled={!me} title={me ? undefined : "로그인하면 바꿀 수 있어요"} onClick={() => setEditing(true)}>
            <Icon name="pen" size={14} />
            프로필 수정
          </button>
        )}
      </section>

      <ul className="mb-kpis" aria-label="활동 요약">
        {kpis.map((kpi) => (
          <li key={kpi.label}>
            <Link href={kpi.href}>
              <span>{kpi.label}</span>
              <b>
                {kpi.value}
                <small>{kpi.unit}</small>
              </b>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mb-grid">
        <section className="cm-side-card" aria-labelledby="member-plants-title">
          <SideTitle id="member-plants-title" more={routes.library}>
            자주 고른 원물
          </SideTitle>
          {notes === null ? null : topPlants.length ? (
            <>
              <p className="mb-caption">저장한 레시피에 들어간 횟수 · 상위 {topPlants.length}종</p>
              <ul className="mb-bars">
                {topPlants.map(({ name, count }) => (
                  <li key={name} title={`${name} ${count}회`}>
                    <span>{name}</span>
                    <span className="mb-bar" aria-hidden="true">
                      <span style={{ width: `${(count / topMax) * 100}%` }} />
                    </span>
                    <b>{count}회</b>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mb-empty">
              아직 저장한 레시피가 없어요.{" "}
              <Link href={routes.recipe} className="doc-inline-link">
                레시피 만들기
              </Link>
            </p>
          )}
        </section>

        <section className="cm-side-card" aria-labelledby="member-activity-title">
          <SideTitle id="member-activity-title" more={routes.community}>
            최근 활동
          </SideTitle>
          <ul className="mb-activity">
            {myPosts.map((post) => (
              <li key={post.id}>
                <span className="hp-tag">글</span>
                <Link href={post.href}>{post.title}</Link>
                <time>{post.time}</time>
              </li>
            ))}
            {myComments.map((comment) => (
              <li key={comment.key}>
                <span className="hp-tag">댓글</span>
                <Link href={comment.href}>{comment.text}</Link>
                <time>{comment.time}</time>
              </li>
            ))}
          </ul>
        </section>

        <section className="cm-side-card" aria-labelledby="member-account-title">
          <SideTitle id="member-account-title">계정 정보</SideTitle>
          <dl className="lb-stats">
            <div>
              <dt>닉네임</dt>
              <dd>{member.name}</dd>
            </div>
            <div>
              <dt>이메일 로그인</dt>
              <dd>
                {me && !me.email ? (
                  <button type="button" className="doc-inline-link no-underline" onClick={() => setAddingEmail(!addingEmail)}>
                    추가하기
                  </button>
                ) : (
                  member.email
                )}
              </dd>
            </div>
            {me && (
              <div>
                <dt>구글 로그인</dt>
                <dd>
                  {me.google ? (
                    "연결됨"
                  ) : (
                    <button
                      type="button"
                      className="doc-inline-link"
                      onClick={() => startLink().catch((error: Error) => setNotice(error.message))}
                    >
                      구글 계정 연결
                    </button>
                  )}
                </dd>
              </div>
            )}
            <div>
              <dt>가입일</dt>
              <dd>{member.joined}</dd>
            </div>
          </dl>
          {me && addingEmail && (
            <form
              className="mb-profile-form"
              onSubmit={async (event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                try {
                  await addEmailLogin(String(form.get("email")).trim(), String(form.get("password")));
                  await refreshMe();
                  setAddingEmail(false);
                  setNotice("이메일 로그인을 추가했어요. 이제 이메일과 비밀번호로도 로그인할 수 있어요.");
                } catch (error) {
                  setNotice(error instanceof Error ? error.message : "이메일 로그인을 추가하지 못했어요.");
                }
              }}
            >
              <label>
                <span>이메일</span>
                <input name="email" type="email" required autoComplete="email" />
              </label>
              <label>
                <span>비밀번호 (영문·숫자 8자 이상)</span>
                <input name="password" type="password" required minLength={8} maxLength={64} autoComplete="new-password" />
              </label>
              <div className="login-actions">
                <button type="submit" className="cmd-action">
                  추가
                </button>
              </div>
            </form>
          )}
          {me && (
            <p className="mb-caption">
              {me.admin ? (
                <Link href={routes.admin} className="doc-inline-link no-underline">
                  관리 콘솔
                </Link>
              ) : (
                <Link href={`${routes.help}/contact`} className="doc-inline-link no-underline">
                  고객문의
                </Link>
              )}
            </p>
          )}
        </section>

        <section className="cm-side-card" aria-labelledby="member-settings-title">
          <SideTitle id="member-settings-title">알림 설정</SideTitle>
          <ul className="mb-settings">
            {notifications.map((label) => (
              <li key={label}>
                <label>
                  <input type="checkbox" />
                  {label}
                </label>
              </li>
            ))}
          </ul>
          <p className="mb-caption">설정 저장은 로그인 기능과 함께 열려요.</p>
        </section>
      </div>
    </div>
  );
}
