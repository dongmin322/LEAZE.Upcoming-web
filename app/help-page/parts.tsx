import Link from "next/link";
import { heroPhoto, Icon } from "../ui";
import { faqs, guides, notices } from "./help-data";

// Section heading; `as="h1"` on detail screens. On the hub, `href` makes the title open the full screen.
export function SectionHead({
  id,
  eyebrow,
  title,
  as: Heading = "h2",
  href,
}: {
  id: string;
  eyebrow: string;
  title: string;
  as?: "h1" | "h2";
  href?: string;
}) {
  return (
    <div className="hp-head">
      <div>
        <p className="eyebrow" lang="en">
          {eyebrow}
        </p>
        <Heading id={id}>
          {href ? (
            <Link href={href} className="hp-head-link">
              {title}
              <Icon name="chevron" size={18} />
              <span className="sr-only"> 전체 화면으로 보기</span>
            </Link>
          ) : (
            title
          )}
        </Heading>
      </div>
    </div>
  );
}

export function NoticeList({ items = notices }: { items?: typeof notices }) {
  return (
    <ul className="hp-list">
      {items.map((notice) => (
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
  );
}

export function FaqList({ items = faqs }: { items?: typeof faqs }) {
  return (
    <ul className="hp-list">
      {items.map((faq) => (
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
  );
}

export function GuideCards() {
  return (
    <ol className="hp-guide">
      {guides.map((guide) => (
        <li key={guide.step}>
          <div className="hp-guide-image hero-art" style={heroPhoto(guide.photo)} aria-hidden="true" />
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
  );
}
