"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadMe, type Me } from "../auth";
import { loadPosts, type MyPost } from "../community-page/my-posts";
import { SideTitle } from "../community-page/parts";
import { allPosts } from "../community-page/posts";
import { plants } from "../recipe-page/blend-data";
import type { LibraryNote } from "../recipe-page/blending";
import { loadNotes } from "../recipe-page/library";
import { Icon, routes } from "../ui";

// Signed-in members see their own nickname, email, join date and stories. Visitors who are not
// logged in see this SAMPLE MEMBER, one of the community's sample authors. Recipe numbers are
// always real (this browser's saved notes).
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

const notifications = ["내 글에 댓글이 달리면 알림", "이웃이 새 레시피를 공유하면 알림", "이벤트·소식 메일 받기"];

export default function MemberDashboard() {
  // Saved notes live in localStorage (recipe-page/library.ts), so read them after mount.
  const [notes, setNotes] = useState<LibraryNote[] | null>(null);
  // undefined while checking login; null = not logged in (or signup unfinished): show the sample.
  const [me, setMe] = useState<Me | null>();
  const [stories, setStories] = useState<MyPost[]>([]);
  useEffect(() => {
    setNotes(loadNotes().filter((note) => note.saved));
    loadMe().then((value) => {
      const member = value?.signedUp ? value : null;
      setMe(member);
      if (member) loadPosts().then((posts) => setStories(posts.filter((post) => post.mine)), () => {});
    });
  }, []);
  if (me === undefined) return null; // no flash of the sample member before the real one

  const member = me
    ? { name: me.name, intro: "", joined: day(me.joinedAt), email: me.email ?? "구글 계정으로 로그인" }
    : sample;
  const myPosts = me
    ? stories.map((post) => ({ ...post, href: `${routes.communityMine}?id=${encodeURIComponent(post.id)}` }))
    : allPosts.filter((post) => post.author === member.name).map((post) => ({ ...post, href: `${routes.community}/${post.id}` }));
  // Comments still live only in each browser, so only the sample member has some to list.
  const myComments = me
    ? []
    : allPosts.flatMap((post) =>
        post.recentComments.filter((comment) => comment.author === member.name).map((comment) => ({ post, comment })),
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

      <section className="cm-side-card mb-profile" aria-labelledby="member-name">
        <div className="cm-avatar mb-avatar" aria-hidden="true" />
        <div>
          <h2 id="member-name">{member.name}</h2>
          {member.intro && <p>{member.intro}</p>}
          <span className="mb-joined">가입일 {member.joined}</span>
        </div>
        <button type="button" className="mb-edit" disabled title="로그인 기능 준비 중">
          <Icon name="pen" size={14} />
          프로필 수정
        </button>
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
            {myComments.map(({ post, comment }) => (
              <li key={`${post.id}-${comment.time}`}>
                <span className="hp-tag">댓글</span>
                <Link href={`${routes.community}/${post.id}`}>{comment.text}</Link>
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
              <dt>이메일</dt>
              <dd>{member.email}</dd>
            </div>
            <div>
              <dt>가입일</dt>
              <dd>{member.joined}</dd>
            </div>
          </dl>
        </section>

        <section className="cm-side-card" aria-labelledby="member-settings-title">
          <SideTitle id="member-settings-title">알림 설정</SideTitle>
          <ul className="mb-settings">
            {notifications.map((label) => (
              <li key={label}>
                <label>
                  <input type="checkbox" disabled />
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
