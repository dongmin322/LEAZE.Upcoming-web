"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { apiCall } from "../auth";
import { plants } from "../catalog";
import { SideTitle } from "../community-page/parts";
import { survey as surveyQuestions } from "../recipe-page/save-form";
import { postLink, sampleTitle } from "./admin-links";

type Bucket = { key: string; signups: number; posts: number; comments: number; views: number };
type Stats = {
  period: Period;
  label: string;
  totals: Record<"members" | "suspended" | "posts" | "comments" | "likes" | "reports" | "inquiries" | "views", number>;
  series: Bucket[];
  pages: { path: string; n: number }[];
  topPosts: { post_id: string; n: number; title: string | null }[];
  categories: { category: string; n: number }[];
  plants: { id: string; n: number }[];
  // From members' 서재 recipes (save popup survey), as they are now.
  survey: { time: Record<string, number>; mood: Record<string, number>; taste: Record<string, number>; brew: number; answered: number; recipes: number };
};

const metrics = [
  ["views", "페이지 조회"],
  ["signups", "가입"],
  ["posts", "게시물"],
  ["comments", "댓글"],
] as const;
const kpis: [keyof Stats["totals"], string][] = [
  ["members", "회원"],
  ["views", "조회 (선택 기간)"],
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

// Days, months and years in UTC, like the Worker's buckets. A week runs Monday to Sunday.
type Period = "week" | "month" | "year";
const periods: [Period, string][] = [
  ["week", "주간"],
  ["month", "월간"],
  ["year", "연간"],
];
const today = () => new Date().toISOString().slice(0, 10);
const thisMonth = () => today().slice(0, 7);
const firstYear = 2024;

export default function AdminStats({ say }: { say: (message: string) => void }) {
  const [period, setPeriod] = useState<Period>("month");
  const [day, setDay] = useState(today);
  const [month, setMonth] = useState(thisMonth);
  const [year, setYear] = useState(() => thisMonth().slice(0, 4));
  const [metric, setMetric] = useState<(typeof metrics)[number][0]>("views");
  const [stats, setStats] = useState<Stats>();

  useEffect(() => {
    const query = { week: `date=${day}`, month: `month=${month}`, year: `year=${year}` }[period];
    apiCall<Stats>(`/api/admin/stats?period=${period}&${query}`).then(setStats, (error: Error) => say(error.message));
  }, [period, day, month, year, say]);
  if (!stats) return <p className="mb-empty">불러오는 중…</p>;
  const years = Array.from({ length: Number(thisMonth().slice(0, 4)) - firstYear + 1 }, (_, i) => String(firstYear + i)).reverse();

  const peak = Math.max(1, ...stats.series.map((day) => day[metric]));
  const sum = stats.series.reduce((total, day) => total + day[metric], 0);

  return (
    <>
      <div className="ac-toolbar">
        <div className="filters" role="group" aria-label="기간 단위">
          {periods.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={period === id} onClick={() => setPeriod(id)}>
              {label}
            </button>
          ))}
        </div>
        {period === "week" ? (
          <input
            type="date"
            value={day}
            min={`${firstYear}-01-01`}
            max={today()}
            aria-label="주 선택 (고른 날짜가 있는 월~일)"
            onChange={(event) => event.target.value && setDay(event.target.value)}
          />
        ) : period === "month" ? (
          <input
            type="month"
            value={month}
            min={`${firstYear}-01`}
            max={thisMonth()}
            aria-label="월 선택"
            onChange={(event) => event.target.value && setMonth(event.target.value)}
          />
        ) : (
          <select value={year} aria-label="연도 선택" onChange={(event) => setYear(event.target.value)}>
            {years.map((value) => (
              <option key={value} value={value}>
                {value}년
              </option>
            ))}
          </select>
        )}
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
          {{ week: `${stats.label} 주간`, month: `${stats.label} 일별`, year: `${stats.label}년 월별` }[stats.period]} 추이 · {metrics.find(([id]) => id === metric)?.[1]}{" "}
          {sum.toLocaleString()}
        </SideTitle>
        <div className="filters" role="group" aria-label="지표">
          {metrics.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={metric === id} onClick={() => setMetric(id)}>
              {label}
            </button>
          ))}
        </div>
        <div className="ac-chart" role="img" aria-label={`일별 ${metric} 막대그래프, 최대 ${peak}`}>
          {stats.series.map((bucket) => (
            <div key={bucket.key} title={`${bucket.key} · ${bucket[metric]}`}>
              <i style={{ height: `${(bucket[metric] / peak) * 100}%` }} />
            </div>
          ))}
        </div>
        <p className="mb-caption ac-axis">
          <span>{stats.series[0]?.key}</span>
          <span>최대 {peak.toLocaleString()}</span>
          <span>{stats.series.at(-1)?.key}</span>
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
      <section className="cm-side-card" aria-labelledby="ac-survey-title">
        <SideTitle id="ac-survey-title">레시피 저장 설문</SideTitle>
        <p className="mb-caption ac-survey-sum">
          서재 레시피 {stats.survey.recipes.toLocaleString()}개 중 {stats.survey.answered.toLocaleString()}개가 설문에 답했어요
          {stats.survey.recipes > 0 && ` (${Math.round((stats.survey.answered / stats.survey.recipes) * 100)}%)`}. &lsquo;실제로 우려 보고
          싶다&rsquo; {stats.survey.brew.toLocaleString()}개.
        </p>
        <div className="ac-grid">
          {surveyQuestions.map(({ id, question, options }) => (
            <div key={id}>
              <h3 className="ac-sub">{question}</h3>
              <Ranking
                rows={options
                  .map((option) => ({ key: option, label: option, n: stats.survey[id][option] ?? 0 }))
                  .filter((row) => row.n > 0)}
              />
            </div>
          ))}
        </div>
      </section>
      <p className="mb-caption">
        조회 수는 날짜와 페이지 주소만 세며, 방문자를 구별하는 정보는 저장하지 않아요. 날짜는 UTC 기준이에요. 서재에 담긴 원물과 설문은
        로그인한 회원이 계정에 저장한 레시피 전체(기간 무관)를 센 값이에요.
      </p>
    </>
  );
}
