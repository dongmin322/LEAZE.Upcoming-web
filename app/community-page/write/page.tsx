import type { Metadata } from "next";
import { Suspense } from "react";
import DocPage, { DocSection } from "../../doc-page";
import WriteForm from "./write-form";

export const metadata: Metadata = { title: "글쓰기 · 커뮤니티", robots: { index: false } };

export default function CommunityWritePage() {
  return (
    <DocPage
      eyebrow="Write a story"
      title={
        <>
          오늘의 작은 발견을
          <br />
          들려주세요
        </>
      }
      description="식물과 함께한 하루, 궁금한 점, 레시피 후기를 자유롭게 남겨 주세요."
    >
      <DocSection id="write-title" title="새 이야기">
        {/* useSearchParams (?edit=) needs a Suspense boundary in a static export. */}
        <Suspense>
          <WriteForm />
        </Suspense>
      </DocSection>
    </DocPage>
  );
}
