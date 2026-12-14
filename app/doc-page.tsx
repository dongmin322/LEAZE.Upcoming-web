import type { ReactNode } from "react";
import { heroPhoto } from "./ui";

// Frame for pages outside the GNB (Our Story, terms, privacy, community write/rules):
// the light hero used by the help page, then a single reading column.
export default function DocPage({
  eyebrow,
  title,
  description,
  photo = "community",
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  // Art from public/hero/<photo>.jpg, shown from its right-hand side.
  photo?: string;
  children: ReactNode;
}) {
  return (
    <main className="cm-page">
      <section className="cm-hero" aria-labelledby="doc-title">
        <div className="shell cm-hero-inner">
          <div className="cm-hero-copy">
            <p className="eyebrow" lang="en">
              {eyebrow}
            </p>
            <h1 id="doc-title">{title}</h1>
            <p>{description}</p>
          </div>
          <div className="cm-hero-image hero-art" style={heroPhoto(photo)} aria-hidden="true" />
        </div>
      </section>
      <div className="shell doc-body">{children}</div>
    </main>
  );
}

// A titled box in the reading column.
export function DocSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="hp-section doc-section" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  );
}

// Shown on legal pages until the copy has been reviewed.
export function DraftNotice({ updated }: { updated: string }) {
  return (
    <p className="doc-draft" role="note">
      <b>예시 문안</b> 서비스 오픈 전 법률 검토를 거쳐 확정될 예정입니다. · 최종 수정일 {updated}
    </p>
  );
}
