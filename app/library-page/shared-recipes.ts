// SAMPLE DATA: recipes other members saved to the library. The site is a static
// export with no server, so these stand in until a shared backend exists.
// plantIds must match ids in recipe-page/blend-data.ts; amounts are grams.

export type SharedRecipe = {
  id: string;
  title: string;
  author: string;
  plantIds: string[];
  amounts: number[];
  likes: number;
};

export const sharedRecipes: SharedRecipe[] = [
  { id: "window-sun", title: "창가에 드는 오후 햇살", author: "초록서랍", plantIds: ["german-chamomile", "lemon-balm", "damask-rose"], amounts: [1.6, 1.4, 1], likes: 48 },
  { id: "rain-ginger", title: "빗소리와 생강 한 잔", author: "오후의찻잔", plantIds: ["ginger", "ceylon-cinnamon", "jujube"], amounts: [1.2, 0.8, 2], likes: 36 },
  { id: "violet-night", title: "보랏빛 밤의 휴식", author: "보라정원", plantIds: ["lavender", "german-chamomile"], amounts: [1.5, 2.5], likes: 61 },
  { id: "forest-walk", title: "숲길을 걷는 아침", author: "숲의기록", plantIds: ["rosemary", "peppermint", "tea-plant"], amounts: [1, 1, 2], likes: 27 },
  { id: "ruby-tea", title: "새콤한 루비빛 티타임", author: "햇살나무", plantIds: ["hibiscus", "rosehip", "schisandra-berry"], amounts: [1.5, 1.5, 1], likes: 33 },
  { id: "spice-market", title: "따뜻한 향신료 시장", author: "오후의찻잔", plantIds: ["green-cardamom", "clove", "ceylon-cinnamon", "ginger"], amounts: [0.8, 0.4, 1.2, 1.2], likes: 19 },
];
