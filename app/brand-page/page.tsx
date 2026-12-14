import type { Metadata } from "next";
import DocPage, { DocSection } from "../doc-page";
import { brand, Wordmark } from "../ui";

export const metadata: Metadata = { title: "브랜드 소개" };

// Colors and fonts are the ones the site actually uses (globals.css); keep them in sync.
const colors = [
  ["잉크", "#30291E", "글과 헤더"],
  ["크림", "#F8EFDF", "배경과 여백"],
  ["올리브 그린", "#708A58", "레시피"],
  ["선플라워", "#FFB823", "식물 도감"],
  ["우드 브라운", "#AF8F6F", "커뮤니티"],
  ["샌드 베이지", "#F2DCBB", "서재"],
];

const fonts = [
  ["Cormorant Garamond", "var(--font-display)", "LEAZE Botanical"],
  ["Noto Serif KR", "var(--font-serif)", "식물과 이야기가 머무는 곳"],
  ["Noto Sans KR", "var(--font-sans)", "향과 맛으로 만나는 식물들"],
  ["Great Vibes", "var(--font-script)", "Find your own ratio"],
];

const voice = [
  ["다정하게", "가르치기보다 곁에서 함께 알아가는 말투로 이야기해요."],
  ["정직하게", "효능을 부풀리지 않고, 주의할 점도 숨기지 않아요."],
  ["천천히", "짧은 문장과 넉넉한 여백으로 한 잔의 차처럼 편안하게 읽히도록 해요."],
];

export default function BrandPage() {
  return (
    <DocPage
      eyebrow="Brand"
      photo="main"
      title={
        <>
          식물과 이야기가
          <br />
          머무는 곳, {brand}
        </>
      }
      description={`${brand}를 이루는 생각과 색, 글꼴, 목소리를 소개해요.`}
    >
      <DocSection id="brand-mark" title="브랜드 약속">
        <div className="doc-split">
          <div className="doc-prose">
            <Wordmark />
            <p>
              작은 식물이 전하는 향과 맛으로, 오늘도 더 평온한 하루를. {brand}는 원물을 알고, 직접 섞어 보고, 그 경험을 이웃과
              나누는 모든 순간에 함께해요.
            </p>
          </div>
          <dl className="doc-stats">
            <div>
              <dt>슬로건</dt>
              <dd>식물과 이야기가 머무는 곳</dd>
            </div>
            <div>
              <dt>핵심 경험</dt>
              <dd>알기 · 섞기 · 나누기</dd>
            </div>
          </dl>
        </div>
      </DocSection>

      <DocSection id="brand-colors" title="브랜드 컬러">
        <ul className="br-swatches">
          {colors.map(([name, hex, use]) => (
            <li key={hex}>
              <i style={{ background: hex }} aria-hidden="true" />
              <b>{name}</b>
              <span>
                {hex} · {use}
              </span>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection id="brand-type" title="글꼴">
        <ul className="br-type">
          {fonts.map(([name, family, sample]) => (
            <li key={name}>
              <span lang="en">{name}</span>
              <p style={{ fontFamily: family }}>{sample}</p>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection id="brand-voice" title="목소리">
        <ol className="doc-promises">
          {voice.map(([title, body], index) => (
            <li key={title}>
              <span className="step-number">0{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </DocSection>
    </DocPage>
  );
}
