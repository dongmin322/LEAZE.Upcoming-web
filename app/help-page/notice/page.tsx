import type { Metadata } from "next";
import { NoticeList, SectionHead } from "../parts";

export const metadata: Metadata = { title: "공지사항 · 도움말" };

export default function Page() {
  return (
    <section className="hp-section" aria-labelledby="notice-title">
      <SectionHead id="notice-title" as="h1" eyebrow="Notice" title="공지사항" />
      <NoticeList />
    </section>
  );
}
