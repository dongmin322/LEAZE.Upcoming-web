export const categories = ["전체", "꽃", "허브", "열매", "잎", "뿌리", "향신료"] as const;

export type Category = (typeof categories)[number];

type PlantEntry = readonly [
  id: string,
  name: string,
  english: string,
  tags: readonly Exclude<Category, "전체">[],
  notes: readonly [string, string],
];

// Append new plants here to preserve their display order on the homepage.
export const plants = (
  [
    ["chamomile", "카모마일", "Chamomile", ["꽃", "허브"], ["달콤함", "편안함"]],
    ["lavender", "라벤더", "Lavender", ["꽃", "허브"], ["플로럴", "은은함"]],
    ["rose", "장미", "Rose", ["꽃"], ["화사함", "우아함"]],
    ["lemon-balm", "레몬밤", "Lemon Balm", ["허브", "잎"], ["상쾌함", "부드러움"]],
    ["hibiscus", "히비스커스", "Hibiscus", ["꽃"], ["새콤함", "선명함"]],
    ["jasmine", "재스민", "Jasmine", ["꽃"], ["향긋함", "부드러움"]],
    ["peppermint", "페퍼민트", "Peppermint", ["허브", "잎"], ["청량함", "시원함"]],
    ["rosemary", "로즈메리", "Rosemary", ["허브", "잎"], ["솔향", "산뜻함"]],
    ["mulberry-leaf", "뽕잎", "Mulberry Leaf", ["잎"], ["고소함", "담백함"]],
    ["green-tea", "녹차", "Green Tea", ["잎"], ["풀향", "깔끔함"]],
    ["rosehip", "로즈힙", "Rosehip", ["열매"], ["상큼함", "산뜻함"]],
    ["jujube", "대추", "Jujube", ["열매"], ["달콤함", "구수함"]],
    ["schisandra", "오미자", "Schisandra", ["열매"], ["새콤함", "다채로움"]],
    ["goji", "구기자", "Goji Berry", ["열매"], ["은은함", "달콤함"]],
    ["quince", "모과", "Quince", ["열매"], ["향긋함", "상큼함"]],
    ["ginger", "생강", "Ginger", ["뿌리", "향신료"], ["알싸함", "따뜻함"]],
    ["burdock", "우엉", "Burdock", ["뿌리"], ["구수함", "고소함"]],
    ["dandelion-root", "민들레 뿌리", "Dandelion Root", ["뿌리"], ["구수함", "쌉쌀함"]],
    ["licorice", "감초", "Licorice Root", ["뿌리"], ["달콤함", "묵직함"]],
    ["chicory", "치커리 뿌리", "Chicory Root", ["뿌리"], ["고소함", "쌉쌀함"]],
    ["cinnamon", "계피", "Cinnamon", ["향신료"], ["달콤함", "따뜻함"]],
    ["cardamom", "카다멈", "Cardamom", ["향신료"], ["상쾌함", "매콤함"]],
    ["clove", "정향", "Clove", ["향신료"], ["짙은 향", "따뜻함"]],
    ["fennel", "펜넬", "Fennel", ["향신료"], ["달콤함", "향긋함"]],
  ] satisfies readonly PlantEntry[]
).map(([id, name, english, tags, notes]: PlantEntry) => ({ id, name, english, tags, notes }));

export function filterPlants(category: Category) {
  return plants.filter((plant) => category === "전체" || plant.tags.includes(category));
}

export const stories = [
  {
    id: "garden-afternoon",
    category: "일상",
    title: "햇살을 머금은 정원의 오후",
    description: "부드러운 카모마일 향이 머무는 평온한 티타임.",
    likes: 124,
    comments: 18,
  },
  {
    id: "rainy-day-blend",
    category: "레시피",
    title: "비 오는 날의 허브 블렌딩",
    description: "비 오는 날, 마음을 채우는 따뜻한 향의 조합.",
    likes: 89,
    comments: 12,
  },
  {
    id: "small-changes",
    category: "이야기",
    title: "식물이 알려준 작은 변화",
    description: "식물이 건네는 다정한 일상의 이야기.",
    likes: 210,
    comments: 25,
  },
  {
    id: "green-desk",
    category: "나의 기록",
    title: "초록이 있는 책상 풍경",
    description: "식물과 책이 함께하는 나만의 작은 공간.",
    likes: 97,
    comments: 14,
  },
];
