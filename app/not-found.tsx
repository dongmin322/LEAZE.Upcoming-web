import type { Metadata } from "next";
import StatusPage from "./status-page";

// Exported as 404.html, which GitHub Pages serves for any unknown address.
export const metadata: Metadata = {
  title: "페이지를 찾을 수 없어요 · Herba & Recipe",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <StatusPage eyebrow="404 · Page not found" title="페이지를 찾을 수 없어요">
      주소가 바뀌었거나 없는 페이지예요. 아래 메뉴에서 다른 페이지로 이동해 보세요.
    </StatusPage>
  );
}
