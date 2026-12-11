import type { PlantCard, PresetCard } from "./blending";
import botanicals from "../botanicals.json";

// The studio offers every plant in the encyclopedia (app/botanicals.json).
export const plants: PlantCard[] = botanicals.map(
  ({ id, name, english, category, taste, aroma, nuance, texture, finish, colorName, color, aromaStrengths, tasteStrengths }) => ({
    id,
    name,
    english,
    category,
    taste,
    aroma,
    nuance,
    texture,
    finish,
    colorName,
    color,
    aromaStrengths,
    tasteStrengths,
  }),
);

// Ids from the old 18-plant list, still inside recipes saved in visitors' browsers.
export const legacyIds: Record<string, string> = {
  chamomile: "german-chamomile",
  rose: "damask-rose",
  jasmine: "arabian-jasmine",
  "green-tea": "tea-plant",
  schisandra: "schisandra-berry",
  cinnamon: "ceylon-cinnamon",
  cardamom: "green-cardamom",
};

export const presets: PresetCard[] = [
  { id: "garden-afternoon", title: "햇살을 머금은 정원의 오후", mood: "Calm", plantIds: ["german-chamomile", "lemon-balm", "lemongrass"] },
  { id: "rainy-day", title: "비 오는 날의 허브 블렌딩", mood: "Cozy", plantIds: ["ginger", "ceylon-cinnamon", "jujube"] },
  { id: "fresh-morning", title: "상쾌한 아침의 시작", mood: "Fresh", plantIds: ["peppermint", "lemongrass", "tea-plant"] },
  { id: "rose-evening", title: "장미빛 저녁의 휴식", mood: "Romantic", plantIds: ["damask-rose", "hibiscus", "rosehip"] },
  { id: "quiet-night", title: "깊은 밤의 고요", mood: "Relax", plantIds: ["lavender", "german-chamomile", "arabian-jasmine"] },
];
