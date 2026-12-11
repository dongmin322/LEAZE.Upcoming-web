// Blend calculations ported from the Figma Make recipe studio.

export const aromaMetrics = [
  { key: "floral", label: "플로럴" },
  { key: "citrus", label: "시트러스" },
  { key: "fruity", label: "프루티" },
  { key: "herbGreen", label: "허브·그린" },
  { key: "spice", label: "스파이스" },
  { key: "woodyRoasted", label: "우디·로스티" },
  { key: "sweet", label: "스위트" },
] as const;

export const tasteMetrics = [
  { key: "sweetness", label: "단맛" },
  { key: "acidity", label: "산미" },
  { key: "bitterness", label: "쓴맛" },
  { key: "astringency", label: "떫은맛" },
  { key: "body", label: "바디감" },
] as const;

export type AromaKey = (typeof aromaMetrics)[number]["key"];
export type TasteKey = (typeof tasteMetrics)[number]["key"];

export type PlantCard = {
  id: string;
  name: string;
  english: string;
  category: string;
  taste: string;
  aroma: string;
  nuance: string;
  texture: string;
  finish: string;
  colorName: string;
  color: string;
  aromaStrengths: Record<AromaKey, number>;
  tasteStrengths: Record<TasteKey, number>;
};

export type PresetCard = {
  id: string;
  title: string;
  mood: string;
  plantIds: string[];
};

export type LibraryNote = {
  id: string;
  title: string;
  key: string;
  plantIds: string[];
  presetId: string | null;
  saved: boolean;
  coverMode: "original" | "color" | "photo";
  photo: string | null;
  amounts: number[];
  // Written in the save popup (save-steps.tsx); absent on notes saved before it existed.
  memo?: string;
  survey?: Record<string, string>;
};

// A recipe's content: the visitor's own story first (if any), then each plant's basics.
export function recipeStory(memo: string | undefined, plants: Pick<PlantCard, "name" | "taste" | "aroma">[]) {
  return {
    memo: memo?.trim() || null,
    plants: plants.map((plant) => `${plant.name} · ${plant.taste}, ${plant.aroma}`),
  };
}

export type RecipeDetails = {
  title: string;
  memo: string;
  survey: Record<string, string>;
  photo: string | null;
};

export const maximumPlants = 5;
export const maximumBlendAmount = 5;
export const defaultBlendAmount = 4;
export const photoLimit = 5 * 1024 * 1024;
export const photoTypes = ["image/jpeg", "image/png", "image/webp"];
export const defaultPlantNames = ["German chamomile", "Lemon balm", "Lemongrass"];

export function distributeAmounts(count: number, total = defaultBlendAmount) {
  if (count < 1) return [];
  const units = Math.round(total * 10);
  const base = Math.floor(units / count);
  return Array.from({ length: count }, (_, index) => (base + (index < units % count ? 1 : 0)) / 10);
}

export function ratiosFromAmounts(amounts: number[]) {
  const total = amounts.reduce((sum, amount) => sum + amount, 0);
  if (!total) return amounts.map(() => 0);
  const raw = amounts.map((amount) => (amount / total) * 100);
  const ratios = raw.map(Math.floor);
  const remainder = 100 - ratios.reduce((sum, ratio) => sum + ratio, 0);
  const order = raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (let index = 0; index < remainder; index++) ratios[order[index].index] += 1;
  return ratios;
}

export function calculateBlend(plants: PlantCard[], amounts: number[]) {
  const ratios = ratiosFromAmounts(amounts);
  const aromas = aromaMetrics.map((metric) => ({
    ...metric,
    strength: plants.reduce(
      (sum, plant, index) => sum + ((ratios[index] ?? 0) * plant.aromaStrengths[metric.key]) / 100,
      0,
    ),
  }));
  const aromaTotal = aromas.reduce((sum, aroma) => sum + aroma.strength, 0);
  const aromaComposition = aromas
    .map((aroma) => ({
      ...aroma,
      value: aromaTotal ? Math.round((aroma.strength / aromaTotal) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value);
  const tastes = tasteMetrics.map((metric) => ({
    ...metric,
    value: Math.round(
      plants.reduce(
        (sum, plant, index) => sum + ((ratios[index] ?? 0) * plant.tasteStrengths[metric.key]) / 100,
        0,
      ),
    ),
  }));
  return {
    total: amounts.reduce((sum, amount) => sum + amount, 0),
    ratios,
    aromas: aromaComposition,
    tastes,
    dominant: aromaComposition[0]?.value ? aromaComposition[0].label : "-",
    supporting: aromaComposition[1]?.value ? aromaComposition[1].label : "-",
  };
}

export function blendKey(ids: string[], preset?: string | null) {
  return preset ? `preset:${preset}` : `blend:${[...ids].sort().join(",")}`;
}

export function blendTitle(plants: Pick<PlantCard, "name" | "english">[]) {
  return plants.length === 3 &&
    defaultPlantNames.every((name) => plants.some((plant) => plant.english === name))
    ? "햇살을 머금은 정원의 오후"
    : `${plants.map((plant) => plant.name).join(" · ")} 블렌딩 티`;
}

export function blendColor(plants: PlantCard[], blendAmounts?: number[]) {
  if (!plants.length) return "#d5c3a1";
  const colors = plants.map(({ color }) => (/^#[0-9a-f]{6}$/i.test(color) ? color : "#ddb369"));
  const amounts =
    blendAmounts?.length === colors.length && blendAmounts.some((amount) => amount > 0)
      ? blendAmounts
      : colors.map(() => 1);
  const weight = amounts.reduce((a, b) => a + b, 0);
  return (
    "#" +
    [1, 3, 5]
      .map((offset) => {
        const sum = colors.reduce(
          (acc, color, index) => acc + parseInt(color.slice(offset, offset + 2), 16) * amounts[index],
          0,
        );
        return Math.round(sum / weight)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}
