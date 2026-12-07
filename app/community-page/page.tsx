import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Icon, ImagePlaceholder } from "../ui";
import CommunityFeed from "./community-feed";

export const metadata: Metadata = { title: "커뮤니티 · Herba & Recipe" };

const conversations = [
  ["허브 키우기에 좋은 계절은 언제인가요?", 24],
  ["말린 허브는 얼마나 보관할 수 있나요?", 18],
  ["작은 공간에서도 키울 수 있는 허브 추천해주세요!", 12],
] as const;

const neighbors = [
  ["초록서랍", "식물과 함께하는 평범한 하루", "12개월"],
  ["오후의찻잔", "허브티와 느린 일상이 좋아요", "9개월"],
  ["숲의기록", "작은 식물들에게 배우는 것들", "8개월"],
] as const;

function SideTitle({ id, children, more }: { id: string; children: ReactNode; more?: boolean }) {
  return (
    <div className="cm-side-title">
      <h2 id={id}>
        <Icon name="leaf" size={20} />
        {children}
      </h2>
      {more && <a href={`#${id}`}>더보기 ›</a>}
    </div>
  );
}

export default function CommunityPage() {
  return (
    <main className="cm-page">
      <section className="cm-hero" aria-labelledby="community-hero-title">
        <div className="shell cm-hero-inner">
          <div className="cm-hero-copy">
            <p className="eyebrow" lang="en">
              Our green corner
            </p>
            <h1 id="community-hero-title">
              식물 곁에서
              <br />
              나누는 이야기
            </h1>
            <p>작은 발견과 궁금한 순간을 함께 나눠요.</p>
          </div>
          <ImagePlaceholder label="히어로 이미지" className="cm-hero-image" />
        </div>
      </section>

      <div className="shell cm-content" id="stories">
        <CommunityFeed />

        <aside className="cm-sidebar">
          <section className="cm-side-card cm-challenge" aria-labelledby="challenge-title">
            <SideTitle id="challenge-title">이번 주 함께하기</SideTitle>
            <ImagePlaceholder label="챌린지 이미지" className="cm-challenge-photo" />
            <h3>나의 창가 정원을 소개해 주세요</h3>
            <p>
              지금, 당신의 창가에는 어떤 식물이 있나요?
              <br />
              식물과 함께하는 일상의 모습을
              <br />
              사진과 이야기로 나눠주세요.
            </p>
            <button type="button" className="cm-button">
              참여하기
              <Icon name="arrow" size={15} />
            </button>
          </section>

          <section className="cm-side-card" aria-labelledby="talk-title">
            <SideTitle id="talk-title" more>
              지금 나누는 이야기
            </SideTitle>
            <ul className="cm-conversations">
              {conversations.map(([title, replies]) => (
                <li key={title}>
                  <b>{title}</b>
                  <span>
                    <Icon name="message" size={12} />
                    {replies}개의 답글
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="cm-side-card" aria-labelledby="neighbor-title">
            <SideTitle id="neighbor-title" more>
              이달의 초록 이웃
            </SideTitle>
            <ul className="cm-neighbors">
              {neighbors.map(([name, desc, months]) => (
                <li key={name}>
                  <div className="cm-avatar cm-avatar-xl" aria-hidden="true" />
                  <p>
                    <b>{name}</b>
                    <span>
                      {desc}
                      <br />
                      이번 달 {months}의 이야기
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <section className="cm-cta" aria-labelledby="community-cta-title">
        <div className="cm-cta-art cm-cta-art-start" aria-hidden="true" />
        <div className="cm-cta-art cm-cta-art-end" aria-hidden="true" />
        <h2 id="community-cta-title">오늘의 작은 발견을 들려주세요</h2>
        <p>식물과 함께하는 당신의 이야기가, 누군가에게는 새로운 영감이 됩니다.</p>
        <button type="button" className="cm-button">
          <Icon name="pen" size={15} />첫 이야기 쓰기
        </button>
      </section>
    </main>
  );
}
