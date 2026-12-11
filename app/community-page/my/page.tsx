import type { Metadata } from "next";
import { Suspense } from "react";
import MyPostView from "./my-post-view";

export const metadata: Metadata = { title: "내 이야기 · 커뮤니티", robots: { index: false } };

// Posts written in this browser have no build-time page, so this one page shows ?id=<post id>.
export default function MyPostPage() {
  return (
    <main className="cm-page">
      {/* useSearchParams (?id=) needs a Suspense boundary in a static export. */}
      <Suspense>
        <MyPostView />
      </Suspense>
    </main>
  );
}
