import type { Metadata } from "next";
import Link from "next/link";
import { SideTitle } from "../community-page/parts";
import { helpItems, Icon, ImagePlaceholder, routes } from "../ui";
import ContactForm from "./contact-form";

export const metadata: Metadata = { title: "도움말" };

const notices = [
  {
    date: "2026.12.10",
    tag: "업데이트",
    title: "서재에서 이웃의 레시피를 함께 볼 수 있어요",
    body: "‘나의 서재’가 ‘서재’로 바뀌었어요. 내가 저장한 레시피와 이웃이 공유한 레시피를 탭으로 나눠 볼 수 있어요.",
  },
  {
    date: "2026.12.09",
    tag: "새 기능",
    title: "식물 도감이 문을 열었어요",
    body: "24종의 식물을 분류와 검색으로 찾아보고, 향과 맛의 결을 한눈에 비교할 수 있어요.",
  },
  {
    date: "2026.12.07",
    tag: "안내",
    title: "레시피는 이 브라우저에 저장돼요",
    body: "회원 기능이 준비될 때까지 저장한 레시피와 표지 사진은 지금 쓰는 브라우저에만 보관돼요. 브라우저 데이터를 지우면 함께 사라지니 참고해 주세요.",
  },
  {
    date: "2026.12.06",
    tag: "안내",
    title: "LEAZE에 오신 것을 환영해요",
    body: "식물이 건네는 향으로 나만의 블렌딩 티를 만들고, 이웃과 이야기를 나누는 공간이에요.",
  },
];

const faqs = [
  {
    q: "저장한 레시피가 사라졌어요.",
    a: "레시피는 이 브라우저의 저장 공간에 보관돼요. 다른 브라우저나 기기, 시크릿 창에서는 보이지 않고, 브라우저 데이터를 지우면 함께 지워져요.",
  },
  {
    q: "레시피에는 식물을 몇 가지까지 넣을 수 있나요?",
    a: "최대 5종까지 고를 수 있고, 2종 이상일 때 서재에 저장할 수 있어요. 원물 양은 0.1g 단위로, 합계 5.0g까지 정할 수 있어요.",
  },
  {
    q: "레시피 표지는 어떻게 바꾸나요?",
    a: "레시피 페이지의 ‘서재’에서 표지 바꾸기를 누르고, 사진(5MB 이하)을 올리거나 찻물의 색만 표시하도록 고를 수 있어요.",
  },
  {
    q: "식물 도감의 향과 맛 수치는 정확한가요?",
    a: "지금 보이는 수치는 식물의 일반적인 특성을 바탕으로 한 참고값이에요. 실제 맛과 향은 산지와 건조 상태, 우리는 방법에 따라 달라질 수 있어요.",
  },
  {
    q: "이웃의 레시피를 내 서재에 담을 수 있나요?",
    a: "아직은 볼 수만 있어요. 마음에 드는 조합은 레시피 페이지에서 같은 식물을 골라 직접 만들어 저장해 주세요.",
  },
  {
    q: "블렌딩 티를 마셔도 괜찮을까요?",
    a: "LEAZE의 레시피는 향과 맛을 즐기기 위한 가상의 조합이에요. 임신 중이거나 복용 중인 약이 있다면 마시기 전에 전문가와 상담해 주세요.",
  },
];

const guides = [
  {
    step: "01",
    title: "식물 도감에서 향을 고르기",
    body: "분류 필터와 검색으로 마음에 드는 식물을 찾고, 향의 결과 맛의 균형을 비교해 보세요.",
    href: routes.herb,
    action: "식물 도감",
  },
  {
    step: "02",
    title: "레시피에서 블렌딩하기",
    body: "식물을 2~5종 고르고 비율을 조절하면 예상되는 찻물 색과 맛의 밸런스를 바로 볼 수 있어요.",
    href: routes.recipe,
    action: "레시피",
  },
  {
    step: "03",
    title: "서재에 저장하기",
    body: "완성한 레시피를 저장하고 표지를 꾸며 보세요. 이웃이 공유한 레시피도 서재에서 만날 수 있어요.",
    href: routes.library,
    action: "서재",
  },
  {
    step: "04",
    title: "커뮤니티에서 나누기",
    body: "식물과 함께한 하루, 궁금한 점, 레시피 후기를 이웃과 나눠 보세요.",
    href: routes.community,
    action: "커뮤니티",
  },
];

export default function HelpPage() {
  return (
    <main className="cm-page">
      <section className="cm-hero" aria-labelledby="help-hero-title">
        <div className="shell cm-hero-inner">
          <div className="cm-hero-copy">
            <p className="eyebrow" lang="en">
              Help center
            </p>
            <h1 id="help-hero-title">
              무엇을
              <br />
              도와드릴까요?
            </h1>
            <p>새 소식과 자주 묻는 질문, 이용 방법을 모아두었어요.</p>
          </div>
          <ImagePlaceholder label="히어로 이미지" className="cm-hero-image" />
        </div>
      </section>

      <div className="shell cm-content hp-content">
        <div className="cm-grid-main hp-main">
          <section id="notice" className="hp-section" aria-labelledby="notice-title">
            <SectionHead id="notice-title" eyebrow="Notice" title="공지사항" />
            <ul className="hp-list">
              {notices.map((notice) => (
                <li key={notice.title}>
                  <details>
                    <summary>
                      <span className="hp-tag">{notice.tag}</span>
                      <b>{notice.title}</b>
                      <time>{notice.date}</time>
                    </summary>
                    <p>{notice.body}</p>
                  </details>
                </li>
              ))}
            </ul>
          </section>

          <section id="faq" className="hp-section" aria-labelledby="faq-title">
            <SectionHead id="faq-title" eyebrow="FAQ" title="자주 묻는 질문" />
            <ul className="hp-list">
              {faqs.map((faq) => (
                <li key={faq.q}>
                  <details>
                    <summary>
                      <span className="hp-q" aria-hidden="true">
                        Q
                      </span>
                      <b>{faq.q}</b>
                    </summary>
                    <p>{faq.a}</p>
                  </details>
                </li>
              ))}
            </ul>
          </section>

          <section id="guide" className="hp-section" aria-labelledby="guide-title">
            <SectionHead id="guide-title" eyebrow="Guide" title="이용 가이드" />
            <ol className="hp-guide">
              {guides.map((guide) => (
                <li key={guide.step}>
                  <ImagePlaceholder label="가이드 이미지" className="hp-guide-image" />
                  <span className="step-number">{guide.step}</span>
                  <h3>{guide.title}</h3>
                  <p>{guide.body}</p>
                  <Link href={guide.href} className="text-link">
                    {guide.action} 바로가기
                    <Icon name="arrow" size={15} />
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <section id="contact" className="hp-section" aria-labelledby="contact-title">
            <SectionHead id="contact-title" eyebrow="Contact" title="문의하기" />
            <ContactForm />
          </section>
        </div>

        <aside className="cm-sidebar hp-side">
          <nav className="cm-side-card" aria-labelledby="help-nav-title">
            <SideTitle id="help-nav-title">도움말 바로가기</SideTitle>
            <ul className="hp-nav">
              {helpItems.map(([label, id]) => (
                <li key={id}>
                  <a href={`#${id}`}>
                    {label}
                    <Icon name="chevron" size={14} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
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

function SectionHead({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <div className="hp-head">
      <p className="eyebrow" lang="en">
        {eyebrow}
      </p>
      <h2 id={id}>{title}</h2>
    </div>
  );
}
