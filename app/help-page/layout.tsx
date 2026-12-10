import Link from "next/link";
import type { ReactNode } from "react";
import { SideTitle } from "../community-page/parts";
import { Icon, ImagePlaceholder, routes } from "../ui";
import HelpNav from "./help-nav";

// Shared frame for the help hub and its detail screens (notice, faq, guide, contact).
export default function HelpLayout({ children }: { children: ReactNode }) {
  return (
    <main className="cm-page">
      <section className="cm-hero" aria-labelledby="help-hero-title">
        <div className="shell cm-hero-inner">
          <div className="cm-hero-copy">
            <p className="eyebrow" lang="en">
              Help center
            </p>
            <p className="hp-hero-title" id="help-hero-title">
              무엇을
              <br />
              도와드릴까요?
            </p>
            <p>새 소식과 자주 묻는 질문, 이용 방법을 모아두었어요.</p>
          </div>
          <ImagePlaceholder label="히어로 이미지" className="cm-hero-image" />
        </div>
      </section>

      <div className="shell cm-content hp-content">
        <div className="cm-grid-main hp-main">{children}</div>

        <aside className="cm-sidebar hp-side">
          <HelpNav />
          <section className="cm-side-card cm-challenge" aria-labelledby="help-community-title">
            <SideTitle id="help-community-title">이웃에게 물어보기</SideTitle>
            <p>
              식물 키우기나 블렌딩이 궁금하다면
              <br />
              커뮤니티의 ‘질문’ 게시판에서
              <br />
              이웃들이 경험을 나눠줄 거예요.
            </p>
            <Link href={routes.community} className="cm-button">
              커뮤니티 가기
              <Icon name="arrow" size={15} />
            </Link>
          </section>
        </aside>
      </div>
    </main>
  );
}
