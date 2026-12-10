import type { Metadata } from "next";
import ContactForm from "../contact-form";
import { SectionHead } from "../parts";

export const metadata: Metadata = { title: "문의하기 · 도움말" };

export default function Page() {
  return (
    <section className="hp-section" aria-labelledby="contact-title">
      <SectionHead id="contact-title" as="h1" eyebrow="Contact" title="문의하기" />
      <ContactForm />
    </section>
  );
}
