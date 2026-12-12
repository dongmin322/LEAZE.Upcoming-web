import type { Metadata } from "next";
import { Suspense } from "react";
import MyPostView from "./my-post-view";

export const metadata: Metadata = { title: "이야기 · 커뮤니티", robots: { index: false } };

// Posts stored on the server have no build-time page, so this one page shows ?id=<post id>.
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
