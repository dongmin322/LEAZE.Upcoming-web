import type { Metadata } from "next";
import { GuideCards, SectionHead } from "../parts";

export const metadata: Metadata = { title: "이용 가이드 · 도움말" };

export default function Page() {
  return (
    <section className="hp-section" aria-labelledby="guide-title">
      <SectionHead id="guide-title" as="h1" eyebrow="Guide" title="이용 가이드" />
      <GuideCards />
    </section>
  );
}
