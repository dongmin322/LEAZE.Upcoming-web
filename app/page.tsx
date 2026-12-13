import Link from "next/link";
import type { ReactNode } from "react";
import { PostImage } from "./community-page/parts";
import { feedOrder } from "./community-page/pagination";
import { allPosts } from "./community-page/posts";
import HerbSection from "./herb-section";
import { asset, heroPhoto, Icon, routes, SectionIntro, TextLink } from "./ui";

// The community feed's first four posts (same order as page 1), each opening its post page.
const stories = feedOrder(allPosts).slice(0, 4);

const recipeSteps: { title: string; detail: ReactNode }[] = [
  {
    title: "식물을 선택하세요",
    detail: (
      <>
        좋아하는 식물의 향과 특성을
        <br />
        살펴보세요.
      </>
    ),
  },
  {
    title: "나만의 비율로 블렌딩",
    detail: (
      <>
        여러 식물을 조합해
        <br />
        나만의 레시피를 만들어보세요.
      </>
    ),
  },
  {
    title: "당신만의 티 완성",
    detail: (
      <>
        오늘의 기분에 어울리는
        <br />
        특별한 한 잔이 완성됩니다.
      </>
    ),
  },
];

export default function Home() {
  return (
    <main>
      <section className="hero hero-photo" style={heroPhoto("main")} aria-labelledby="hero-title">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <p className="eyebrow" lang="en">
              Plants for a calm day
            </p>
            <p className="hero-script" lang="en">
              Blend your own story
            </p>
            <h1 id="hero-title">
              식물이 건네는 향으로
              <br />
              당신만의 레시피를
            </h1>
            <p className="hero-description">
              작은 식물이 전하는 향과 맛,
              <br />
              오늘의 기분에 어울리는 블렌딩 티를 만들어보세요.
              <br />
              일상 속, 식물이 건네는 특별한 이야기가 시작됩니다.
            </p>
          </div>
        </div>
      </section>

      <section className="section recipe-section" aria-labelledby="recipe-title">
        <div className="shell section-layout">
          <SectionIntro
            id="recipe-title"
            number="01. Make your recipe"
            title={
              <>
                나만의 블렌딩 티,
                <br />
                가상의 레시피
              </>
            }
            href={routes.recipe}
            action="레시피 만들기"
          >
            좋아하는 꽃과 허브를 선택하고,
            <br />
            향과 맛의 조화를 통해 세상에 하나뿐인
            <br />
            레시피를 만들어보세요.
          </SectionIntro>
          {/* Step texts on the first row; under them a plant card (01) and one scene spanning 02 and 03. */}
          <div className="recipe-steps">
            <ol>
              {recipeSteps.map((step, index) => (
                <li className="recipe-step" key={step.title}>
                  <span className="step-number">0{index + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                </li>
              ))}
            </ol>
            <div className="recipe-art recipe-art-plant" aria-hidden="true">
              <div className="recipe-plant-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset("/home/step-plant.webp")} alt="" />
                <b>카모마일</b>
                <small>편안함</small>
              </div>
              <span className="step-arrow">
                <Icon name="chevron" size={16} />
              </span>
            </div>
            <div className="recipe-art recipe-art-scene" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/home/step-blend.jpg")} alt="" />
              <span className="step-arrow">
                <Icon name="chevron" size={16} />
              </span>
            </div>
          </div>
        </div>
      </section>

      <HerbSection />

      <section className="section community-section" aria-labelledby="community-title">
        <div className="shell section-layout">
          <SectionIntro
            id="community-title"
            number="03. Stories & community"
            title="이야기와 기록"
            href={routes.community}
            action="커뮤니티 둘러보기"
          >
            식물과 함께하는 사람들의 이야기,
            <br />
            계절의 기록, 일상 속 작은 발견들을 만나보세요.
            <br />
            당신의 이야기도 들려주세요.
          </SectionIntro>
          <div className="section-content">
            <div className="content-toolbar community-toolbar">
              <TextLink href={`${routes.community}#stories`}>모든 이야기 보기</TextLink>
            </div>
            <div className="story-grid">
              {stories.map((story) => (
                <Link key={story.id} href={`${routes.community}/${story.id}`} className="story-card">
                  <div className="story-media">
                    <PostImage id={story.id} title={story.title} />
                    <span className="story-tag">{story.category}</span>
                  </div>
                  <div className="story-copy">
                    <h3>{story.title}</h3>
                    <p>{story.excerpt}</p>
                    <div className="story-stats">
                      <span>
                        <Icon name="heart" size={15} />
                        <span className="sr-only">좋아요 </span>
                        {story.likes}
                      </span>
                      <span>
                        <Icon name="message" size={15} />
                        <span className="sr-only">댓글 </span>
                        {story.comments}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
