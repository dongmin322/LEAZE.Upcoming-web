import type { Metadata } from "next";
import Link from "next/link";
import { Icon, routes } from "../ui";
import { faqs, guides, notices } from "./help-data";
import { FaqList, NoticeList, SectionHead } from "./parts";

export const metadata: Metadata = { title: "도움말" };

const help = (slug: string) => `${routes.help}/${slug}`;

export default function HelpPage() {
  return (
    <>
      <h1 className="sr-only">도움말</h1>
      <section id="notice" className="hp-section" aria-labelledby="notice-title">
        <SectionHead id="notice-title" eyebrow="Notice" title="공지사항" href={help("notice")} />
        <NoticeList items={notices.slice(0, 3)} />
      </section>

      <section id="faq" className="hp-section" aria-labelledby="faq-title">
        <SectionHead id="faq-title" eyebrow="FAQ" title="자주 묻는 질문" href={help("faq")} />
        <FaqList items={faqs.slice(0, 3)} />
      </section>

      <div className="hp-pair">
        <section id="guide" className="hp-section" aria-labelledby="guide-title">
          <SectionHead id="guide-title" eyebrow="Guide" title="이용 가이드" href={help("guide")} />
          <ol className="hp-steps">
            {guides.map((guide) => (
              <li key={guide.step}>
                <span className="step-number">{guide.step}</span>
                {guide.title}
              </li>
            ))}
          </ol>
        </section>

        <section id="contact" className="hp-section" aria-labelledby="contact-title">
          <SectionHead id="contact-title" eyebrow="Contact" title="문의하기" href={help("contact")} />
          <p className="hp-lead">
            찾는 답이 없나요?
            <br />
            궁금한 점이나 불편한 점을 남겨 주세요.
          </p>
          <Link href={help("contact")} className="cm-button hp-cta">
            <Icon name="pen" size={15} />
            문의 작성하기
          </Link>
        </section>
      </div>
    </>
  );
}
