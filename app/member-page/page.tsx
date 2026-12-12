import type { Metadata } from "next";
import LoginCard from "../login-card";
import { ImagePlaceholder } from "../ui";
import MemberDashboard from "./member-dashboard";

export const metadata: Metadata = { title: "회원 정보", robots: { index: false } };

export default function MemberPage() {
  return (
    <main className="cm-page">
      <section className="cm-hero" aria-labelledby="member-hero-title">
        <div className="shell cm-hero-inner">
          <div className="cm-hero-copy">
            <p className="eyebrow" lang="en">
              My page
            </p>
            <h1 id="member-hero-title">
              나의 초록 활동을
              <br />
              한눈에
            </h1>
            <p>저장한 레시피와 나눈 이야기, 계정 정보를 모아 보여드려요.</p>
          </div>
          <ImagePlaceholder label="히어로 이미지" className="cm-hero-image" />
        </div>
      </section>
      <div className="shell">
        <LoginCard />
      </div>
      <MemberDashboard />
    </main>
  );
}
