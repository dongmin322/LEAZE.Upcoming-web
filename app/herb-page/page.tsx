import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon, ImagePlaceholder, routes } from "../ui";
import HerbBrowser from "./herb-browser";

export const metadata: Metadata = { title: "식물 도감" };

export default function HerbPage() {
  return (
    <main className="cm-page">
      <section className="cm-hero" aria-labelledby="herb-hero-title">
        <div className="shell cm-hero-inner">
          <div className="cm-hero-copy">
            <p className="eyebrow" lang="en">
              Plant encyclopedia
            </p>
            <h1 id="herb-hero-title">
              향과 맛으로
              <br />
              만나는 식물들
            </h1>
            <p>꽃과 허브, 열매와 뿌리가 지닌 이야기를 살펴보세요.</p>
          </div>
          <ImagePlaceholder label="히어로 이미지" className="cm-hero-image" />
        </div>
      </section>

      {/* useSearchParams (?plant=) needs a Suspense boundary in a static export. */}
      <Suspense>
        <HerbBrowser />
      </Suspense>

      <section className="cm-cta" aria-labelledby="herb-cta-title">
        <div className="cm-cta-art cm-cta-art-start" aria-hidden="true" />
        <div className="cm-cta-art cm-cta-art-end" aria-hidden="true" />
        <h2 id="herb-cta-title">마음에 드는 식물을 찾으셨나요?</h2>
        <p>골라둔 식물을 섞어 오늘의 기분에 어울리는 한 잔을 만들어보세요.</p>
        <Link href={routes.recipe} className="cm-button">
          <Icon name="leaf" size={15} />
          레시피 만들기
        </Link>
      </section>
    </main>
  );
}
