import type { Metadata } from "next";
import { plants, presets } from "./blend-data";
import BlendStudio from "./blend-studio";

export const metadata: Metadata = {
  title: "레시피 · Herba & Recipe",
  description: "식물이 건네는 향으로 당신만의 블렌딩 티를 만들어보세요.",
};

export default function RecipePage() {
  return <BlendStudio plants={plants} presets={presets} />;
}
