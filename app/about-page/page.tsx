import type { Metadata } from "next";
import Link from "next/link";
import { plants } from "../catalog";
import DocPage, { DocSection } from "../doc-page";
import { brand, Icon, ImagePlaceholder, routes } from "../ui";

export const metadata: Metadata = { title: "Our Story" };

const values = [
  {
    title: "식물을 있는 그대로",
    body: "원물마다 다른 향과 맛, 쓰임을 꾸밈없이 기록해요. 좋은 점만큼 주의할 점도 함께 알려드려요.",
  },
  {
    title: "나만의 비율로",
    body: "정해진 정답 대신, 오늘의 기분에 맞춰 직접 고르고 섞어 보는 즐거움을 드리고 싶어요.",
  },
  {
    title: "함께 자라는 기록",
    body: "한 사람의 작은 발견이 다른 사람의 첫 블렌딩이 되도록, 이야기를 나누는 공간을 만들어요.",
  },
];

export default function AboutPage() {
  return (
    <DocPage
      eyebrow="Our story"
      title={
        <>
          한 잔의 차에서
          <br />
          시작된 이야기
        </>
      }
      description={`${brand}가 식물과 사람을 잇는 방법을 소개해요.`}
    >
      <DocSection id="about-start" title="우리가 시작한 이유">
        <div className="doc-split">
          <div className="doc-prose">
            <p>
              바쁜 하루 끝에 우려낸 카모마일 한 잔이 생각보다 큰 위로가 되었던 날이 있었어요. 그날 이후 우리는 찻잎과 꽃,
              열매와 뿌리가 가진 저마다의 향을 하나씩 알아가기 시작했어요.
            </p>
            <p>
              {brand}는 그 기록을 모아, 누구나 식물의 향과 맛을 이해하고 자기만의 블렌딩을 만들어 볼 수 있도록 돕는 공간이에요.
            </p>
          </div>
          <ImagePlaceholder label="브랜드 이미지" className="doc-photo" />
        </div>
      </DocSection>

      <DocSection id="about-values" title="우리가 지키는 것">
        <ol className="doc-cards">
          {values.map((value, index) => (
            <li key={value.title}>
              <ImagePlaceholder label="가치 이미지" className="doc-card-image" />
              <span className="step-number">0{index + 1}</span>
              <h3>{value.title}</h3>
              <p>{value.body}</p>
            </li>
          ))}
        </ol>
      </DocSection>

      <DocSection id="about-now" title="지금의 LEAZE">
        <dl className="doc-stats">
          <div>
            <dt>도감 속 원물</dt>
            <dd>{plants.length}종</dd>
          </div>
          <div>
            <dt>함께하는 공간</dt>
            <dd>레시피 · 도감 · 커뮤니티 · 서재</dd>
          </div>
        </dl>
        <div className="doc-links">
          <Link href={routes.herb} className="cm-button">
            식물 도감 둘러보기
            <Icon name="arrow" size={15} />
          </Link>
          <Link href={routes.recipe} className="text-link">
            레시피 만들기
            <Icon name="arrow" size={15} />
          </Link>
        </div>
      </DocSection>
    </DocPage>
  );
}
