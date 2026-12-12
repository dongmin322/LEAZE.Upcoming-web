"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { apiCall } from "../auth";
import { plants } from "../catalog";
import { SideTitle } from "../community-page/parts";
import { postLink, sampleTitle } from "./admin-links";

type Day = { day: string; signups: number; posts: number; comments: number; views: number };
type Stats = {
  days: number;
  totals: Record<"members" | "suspended" | "posts" | "comments" | "likes" | "reports" | "inquiries" | "views", number>;
  series: Day[];
  pages: { path: string; n: number }[];
  topPosts: { post_id: string; n: number; title: string | null }[];
  categories: { category: string; n: number }[];
  plants: { id: string; n: number }[];
};

const metrics = [
  ["views", "페이지 조회"],
  ["signups", "가입"],
  ["posts", "게시물"],
  ["comments", "댓글"],
] as const;
const kpis: [keyof Stats["totals"], string][] = [
  ["members", "회원"],
  ["views", "조회 (기간)"],
  ["posts", "게시물"],
  ["comments", "댓글"],
  ["likes", "좋아요"],
  ["suspended", "정지 중"],
  ["reports", "처리 대기 신고"],
  ["inquiries", "처리 대기 문의"],
];
// Page paths as visitors know them.
const pageNames: Record<string, string> = {
  "/": "메인",
  "/recipe-page": "레시피",
  "/herb-page": "식물 도감",
  "/community-page": "커뮤니티",
  "/library-page": "서재",
  "/member-page": "회원 정보",
  "/help-page": "도움말",
};
const plantName = (id: string) => plants.find((plant) => plant.id === id)?.name ?? id;

// Ranked rows drawn as bars against the largest value.
function Ranking({ rows }: { rows: { key: string; label: ReactNode; n: number }[] }) {
  if (!rows.length) return <p className="mb-empty">아직 데이터가 없어요.</p>;
  const top = Math.max(...rows.map((row) => row.n));
  return (
    <ol className="ac-rank">
      {rows.map((row) => (
        <li key={row.key}>
          <span>{row.label}</span>
          <i style={{ width: `${(row.n / top) * 100}%` }} />
          <b>{row.n.toLocaleString()}</b>
        </li>
      ))}
    </ol>
  );
}

export default function AdminStats({ say }: { say: (message: string) => void }) {
  const [days, setDays] = useState(30);
  const [metric, setMetric] = useState<(typeof metrics)[number][0]>("views");
  const [stats, setStats] = useState<Stats>();

  useEffect(() => {
    apiCall<Stats>(`/api/admin/stats?days=${days}`).then(setStats, (error: Error) => say(error.message));
  }, [days, say]);
  if (!stats) return <p className="mb-empty">불러오는 중…</p>;

  const peak = Math.max(1, ...stats.series.map((day) => day[metric]));
  const sum = stats.series.reduce((total, day) => total + day[metric], 0);

  return (
    <>
      <div className="ac-toolbar">
        <label>
          기간{" "}
          <select value={days} onChange={(event) => setDays(Number(event.target.value))}>
            <option value={7}>최근 7일</option>
            <option value={30}>최근 30일</option>
            <option value={90}>최근 90일</option>
          </select>
        </label>
      </div>
      <div className="mb-kpis ac-kpis">
        {kpis.map(([key, label]) => (
          <div key={key}>
            <span>{label}</span>
            <b>{stats.totals[key].toLocaleString()}</b>
          </div>
        ))}
      </div>

      <section className="cm-side-card" aria-labelledby="ac-trend-title">
        <SideTitle id="ac-trend-title">
          일별 추이 · {metrics.find(([id]) => id === metric)?.[1]} {sum.toLocaleString()}
        </SideTitle>
        <div className="filters" role="group" aria-label="지표">
          {metrics.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={metric === id} onClick={() => setMetric(id)}>
              {label}
            </button>
          ))}
        </div>
        <div className="ac-chart" role="img" aria-label={`일별 ${metric} 막대그래프, 최대 ${peak}`}>
          {stats.series.map((day) => (
            <div key={day.day} title={`${day.day} · ${day[metric]}`}>
              <i style={{ height: `${(day[metric] / peak) * 100}%` }} />
            </div>
          ))}
        </div>
        <p className="mb-caption ac-axis">
          <span>{stats.series[0]?.day}</span>
          <span>최대 {peak.toLocaleString()}</span>
          <span>{stats.series.at(-1)?.day}</span>
        </p>
      </section>

      <div className="ac-grid">
        <section className="cm-side-card" aria-labelledby="ac-pages-title">
          <SideTitle id="ac-pages-title">많이 본 페이지</SideTitle>
          <Ranking rows={stats.pages.map((row) => ({ key: row.path, label: pageNames[row.path] ?? row.path, n: row.n }))} />
        </section>
        <section className="cm-side-card" aria-labelledby="ac-posts-title">
          <SideTitle id="ac-posts-title">좋아요 많은 글</SideTitle>
          <Ranking
            rows={stats.topPosts.map((row) => ({
              key: row.post_id,
              label: <Link href={postLink(row.post_id)}>{row.title ?? sampleTitle(row.post_id) ?? "(삭제된 글)"}</Link>,
              n: row.n,
            }))}
          />
        </section>
        <section className="cm-side-card" aria-labelledby="ac-plants-title">
          <SideTitle id="ac-plants-title">서재에 많이 담긴 원물</SideTitle>
          <Ranking rows={stats.plants.map((row) => ({ key: row.id, label: plantName(row.id), n: row.n }))} />
        </section>
        <section className="cm-side-card" aria-labelledby="ac-cat-title">
          <SideTitle id="ac-cat-title">분류별 게시물</SideTitle>
          <Ranking rows={stats.categories.map((row) => ({ key: row.category, label: row.category, n: row.n }))} />
        </section>
      </div>
      <p className="mb-caption">조회 수는 날짜와 페이지 주소만 세며, 방문자를 구별하는 정보는 저장하지 않아요. 날짜는 UTC 기준이에요.</p>
    </>
  );
}
