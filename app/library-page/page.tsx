import type { Metadata } from "next";
import { ComingSoon } from "../status-page";

export const metadata: Metadata = {
  title: "나의 서재 · Herba & Recipe",
  robots: { index: false },
};

export default function LibraryPage() {
  return <ComingSoon name="나의 서재" />;
}
