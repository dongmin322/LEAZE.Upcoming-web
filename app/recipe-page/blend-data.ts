import type { PlantCard, PresetCard } from "./blending";

// SAMPLE DATA: the Figma Make prototype keeps its plant records in a CMS that
// could not be exported, so these strengths (0–100) and brew colors are
// placeholder estimates. Replace them with the real values when available.

type Row = [
  id: string,
  name: string,
  english: string,
  category: PlantCard["category"],
  notes: [taste: string, aroma: string, nuance: string, texture: string, finish: string],
  color: [name: string, hex: string],
  aroma: [floral: number, citrus: number, fruity: number, herbGreen: number, spice: number, woodyRoasted: number, sweet: number],
  taste: [sweetness: number, acidity: number, bitterness: number, astringency: number, body: number],
];

const rows: Row[] = [
  ["chamomile", "카모마일", "Chamomile", "flower", ["은은한 단맛", "사과 같은 꽃향", "편안함", "부드러움", "은은한 여운"], ["연한 금빛", "#e3b85c"], [70, 5, 35, 25, 0, 5, 50], [35, 5, 10, 5, 30]],
  ["lavender", "라벤더", "Lavender", "flower", ["쌉쌀한 단맛", "맑은 플로럴", "차분함", "매끄러움", "깨끗한 여운"], ["옅은 연둣빛", "#d8c97c"], [85, 5, 5, 35, 5, 10, 20], [10, 5, 30, 10, 20]],
  ["rose", "장미", "Rose", "flower", ["부드러운 단맛", "화사한 장미향", "우아함", "실키함", "달콤한 여운"], ["연분홍빛", "#e3a08a"], [90, 5, 30, 5, 0, 5, 45], [25, 10, 5, 10, 25]],
  ["hibiscus", "히비스커스", "Hibiscus", "flower", ["새콤함", "베리 같은 과일향", "선명함", "가벼움", "상큼한 여운"], ["루비빛", "#a3243b"], [25, 30, 70, 5, 0, 0, 15], [10, 85, 5, 25, 25]],
  ["jasmine", "재스민", "Jasmine", "flower", ["은은한 단맛", "향긋한 흰 꽃향", "우아함", "매끄러움", "긴 여운"], ["맑은 황금빛", "#dcc174"], [90, 5, 15, 20, 0, 0, 35], [15, 5, 15, 15, 20]],
  ["lemon-balm", "레몬밤", "Lemon Balm", "herb", ["산뜻함", "레몬 같은 허브향", "상쾌함", "가벼움", "깔끔한 여운"], ["연둣빛", "#cdc879"], [5, 70, 10, 60, 0, 0, 10], [10, 15, 10, 5, 15]],
  ["peppermint", "페퍼민트", "Peppermint", "herb", ["청량함", "시원한 민트향", "상쾌함", "가벼움", "시원한 여운"], ["맑은 연두빛", "#b9b15b"], [0, 10, 0, 90, 10, 0, 5], [5, 5, 20, 10, 15]],
  ["rosemary", "로즈메리", "Rosemary", "herb", ["쌉쌀함", "솔잎 같은 허브향", "산뜻함", "가벼움", "개운한 여운"], ["옅은 올리브빛", "#b8ae6a"], [5, 10, 0, 85, 15, 20, 0], [0, 5, 40, 25, 25]],
  ["lemongrass", "레몬그라스", "Lemongrass", "herb", ["산뜻함", "레몬 같은 풀향", "경쾌함", "가벼움", "깔끔한 여운"], ["밝은 금빛", "#e0c46a"], [0, 80, 5, 55, 5, 5, 10], [10, 15, 5, 5, 15]],
  ["green-tea", "녹차", "Green Tea", "herb", ["담백함", "싱그러운 풀향", "깔끔함", "부드러움", "쌉쌀한 여운"], ["연녹빛", "#b5b355"], [5, 5, 0, 80, 0, 15, 10], [10, 5, 40, 45, 35]],
  ["rosehip", "로즈힙", "Rosehip", "fruit", ["새콤함", "상큼한 과일향", "산뜻함", "가벼움", "새콤한 여운"], ["주홍빛", "#c8553c"], [5, 25, 75, 5, 0, 5, 20], [15, 70, 5, 20, 25]],
  ["jujube", "대추", "Jujube", "fruit", ["달콤함", "구수한 과일향", "따뜻함", "묵직함", "달큰한 여운"], ["호박빛", "#a8642d"], [0, 0, 55, 0, 10, 35, 75], [70, 10, 5, 5, 60]],
  ["schisandra", "오미자", "Schisandra", "fruit", ["다섯 가지 맛", "새콤한 베리향", "다채로움", "선명함", "오래 남는 여운"], ["붉은 장밋빛", "#b33a3f"], [5, 20, 70, 10, 15, 5, 10], [20, 75, 30, 30, 40]],
  ["quince", "모과", "Quince", "fruit", ["향긋한 단맛", "잘 익은 과일향", "포근함", "부드러움", "향긋한 여운"], ["금빛 호박색", "#d39a3d"], [10, 30, 70, 5, 0, 5, 55], [45, 40, 5, 15, 35]],
  ["ginger", "생강", "Ginger", "spice", ["알싸함", "매콤한 뿌리향", "따뜻함", "묵직함", "화끈한 여운"], ["연한 황토빛", "#d2aa5f"], [0, 15, 0, 15, 90, 20, 10], [10, 5, 20, 10, 55]],
  ["cinnamon", "계피", "Cinnamon", "spice", ["달큰함", "달콤한 나무향", "포근함", "묵직함", "따뜻한 여운"], ["적갈색", "#9a4f28"], [0, 0, 5, 0, 70, 60, 65], [40, 0, 15, 25, 55]],
  ["cardamom", "카다멈", "Cardamom", "spice", ["상쾌한 매콤함", "시원한 향신료향", "이국적", "가벼움", "산뜻한 여운"], ["옅은 금빛", "#d7b874"], [10, 25, 5, 30, 75, 10, 15], [10, 5, 20, 10, 30]],
  ["clove", "정향", "Clove", "spice", ["진한 매콤함", "짙은 향신료향", "깊음", "묵직함", "긴 여운"], ["짙은 호박색", "#8a4b24"], [5, 0, 5, 5, 90, 40, 20], [10, 0, 35, 40, 55]],
];

export const plants: PlantCard[] = rows.map(
  ([id, name, english, category, [taste, aroma, nuance, texture, finish], [colorName, color], a, t]) => ({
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
    aromaStrengths: {
      floral: a[0],
      citrus: a[1],
      fruity: a[2],
      herbGreen: a[3],
      spice: a[4],
      woodyRoasted: a[5],
      sweet: a[6],
    },
    tasteStrengths: { sweetness: t[0], acidity: t[1], bitterness: t[2], astringency: t[3], body: t[4] },
  }),
);

export const presets: PresetCard[] = [
  { id: "garden-afternoon", title: "햇살을 머금은 정원의 오후", mood: "Calm", plantIds: ["chamomile", "lemon-balm", "lemongrass"] },
  { id: "rainy-day", title: "비 오는 날의 허브 블렌딩", mood: "Cozy", plantIds: ["ginger", "cinnamon", "jujube"] },
  { id: "fresh-morning", title: "상쾌한 아침의 시작", mood: "Fresh", plantIds: ["peppermint", "lemongrass", "green-tea"] },
  { id: "rose-evening", title: "장미빛 저녁의 휴식", mood: "Romantic", plantIds: ["rose", "hibiscus", "rosehip"] },
  { id: "quiet-night", title: "깊은 밤의 고요", mood: "Relax", plantIds: ["lavender", "chamomile", "jasmine"] },
];
