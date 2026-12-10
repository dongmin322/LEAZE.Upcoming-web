import type { Metadata } from "next";
import Link from "next/link";
import { Icon, ImagePlaceholder, routes } from "../ui";
import LibraryShelf from "./library-shelf";

export const metadata: Metadata = { title: "서재", robots: { index: false } };

export default function LibraryPage() {
  return (
    <main className="cm-page">
      <section className="cm-hero" aria-labelledby="library-hero-title">
        <div className="shell cm-hero-inner">
          <div className="cm-hero-copy">
            <p className="eyebrow" lang="en">
              Our shared library
            </p>
            <h1 id="library-hero-title">
              함께 채워가는
              <br />
              레시피 서재
            </h1>
            <p>내가 저장한 블렌딩과 이웃의 레시피를 한 곳에서 만나보세요.</p>
          </div>
          <ImagePlaceholder label="히어로 이미지" className="cm-hero-image" />
        </div>
      </section>

      <LibraryShelf />

      <section className="cm-cta" aria-labelledby="library-cta-title">
        <div className="cm-cta-art cm-cta-art-start" aria-hidden="true" />
        <div className="cm-cta-art cm-cta-art-end" aria-hidden="true" />
        <h2 id="library-cta-title">새로운 한 잔을 더해볼까요?</h2>
        <p>식물 도감에서 마음에 드는 향을 찾아 서재를 채워보세요.</p>
        <Link href={routes.herb} className="cm-button">
          <Icon name="leaf" size={15} />
          식물 도감 둘러보기
        </Link>
      </section>
    </main>
  );
}
