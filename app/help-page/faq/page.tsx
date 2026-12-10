import type { Metadata } from "next";
import { FaqList, SectionHead } from "../parts";

export const metadata: Metadata = { title: "자주 묻는 질문 · 도움말" };

export default function Page() {
  return (
    <section className="hp-section" aria-labelledby="faq-title">
      <SectionHead id="faq-title" as="h1" eyebrow="FAQ" title="자주 묻는 질문" />
      <FaqList />
    </section>
  );
}
