import type { Metadata } from "next";
import { ComingSoon } from "../status-page";

export const metadata: Metadata = {
  title: "식물 도감 · Herba & Recipe",
  robots: { index: false },
};

export default function HerbPage() {
  return <ComingSoon name="식물 도감" />;
}
