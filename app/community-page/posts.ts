// Community posts shared by the feed and the post detail pages.
// TEMPORARY CONTENT: bodies and comments are sample text until real posts exist.

export const categories = ["전체", "일상", "질문", "레시피 후기", "식물 자랑"] as const;
export type Category = (typeof categories)[number];

export type Comment = { author: string; time: string; text: string };

export type Post = {
  id: string;
  author: string;
  authorNote: string;
  time: string;
  category: Exclude<Category, "전체">;
  title: string;
  excerpt: string;
  body: string[];
  tags: string[];
  likes: number;
  comments: number;
  recentComments: Comment[];
};

export const featuredPost: Post = {
  id: "rosemary-new-leaves",
  author: "초록서랍",
  authorNote: "식물과 함께하는 평범한 하루",
  time: "2시간 전",
  category: "식물 자랑",
  title: "창가의 로즈마리에 새잎이 났어요",
  excerpt:
    "지난봄에 심은 로즈마리가 드디어 새잎을 내주었어요. 햇살을 받을 때마다 향이 더 진해지는 것 같아 아침이 기다려집니다.",
  body: [
    "지난봄에 심은 로즈마리가 드디어 새잎을 내주었어요. 햇살을 받을 때마다 향이 더 진해지는 것 같아 아침이 기다려집니다.",
    "처음 데려왔을 때는 잎끝이 마르고 힘이 없어서 걱정이 많았어요. 물을 너무 자주 준 탓이었는지, 흙이 마를 때까지 기다려 주기로 하고 나서부터 조금씩 기운을 되찾더라고요.",
    "요즘은 아침마다 창문을 열고 잎을 살짝 쓸어 보는 게 작은 습관이 되었어요. 손끝에 남는 솔향이 하루를 산뜻하게 시작하게 해줘요.",
    "작은 화분이지만, 제 하루에 큰 기쁨이에요. 조금 더 자라면 몇 줄기 잘라서 레몬밤과 함께 차로 우려 볼 생각이에요.",
  ],
  tags: ["로즈마리", "베란다정원", "식물키우기", "일상의기록"],
  likes: 24,
  comments: 8,
  recentComments: [
    { author: "햇살나무", time: "1시간 전", text: "새잎 색이 정말 싱그러워요! 물 주기 간격을 바꾸신 게 효과가 있었나 봐요." },
    { author: "오후의찻잔", time: "40분 전", text: "로즈마리랑 레몬밤 조합 좋아요. 꿀을 조금 넣으면 훨씬 부드러워져요." },
    { author: "숲의기록", time: "12분 전", text: "아침마다 잎을 쓸어 보는 습관, 저도 따라 해보고 싶네요." },
  ],
};

export const posts: Post[] = [
  {
    id: "lavender-drying",
    author: "보라정원",
    authorNote: "보랏빛 꽃을 좋아하는 초보 가드너",
    time: "5시간 전",
    category: "질문",
    title: "라벤더를 말릴 때 향을 오래 남기는 방법이 있나요?",
    excerpt:
      "올해 처음으로 라벤더를 수확했는데, 말리고 나니 향이 생각보다 빨리 약해지는 것 같아요. 더 오래 향을 보관할 수 있는 방법이 있을까요?",
    body: [
      "올해 처음으로 라벤더를 수확했어요. 꽃대가 반쯤 피었을 때 잘라서 거꾸로 매달아 말렸는데, 말리고 나니 향이 생각보다 빨리 약해지는 것 같아요.",
      "지금은 유리병에 담아 부엌 선반에 두고 있어요. 햇빛이 드는 자리라 그런 걸까요? 아니면 수확 시기가 너무 늦었던 걸까요?",
      "말린 라벤더로 차도 우리고, 작은 향주머니도 만들어 보고 싶어요. 향을 오래 지키는 보관 방법을 알고 계신 분들의 경험을 듣고 싶어요.",
    ],
    tags: ["라벤더", "건조", "보관법", "질문"],
    likes: 16,
    comments: 12,
    recentComments: [
      { author: "숲의기록", time: "4시간 전", text: "햇빛이 직접 닿지 않는 서늘한 곳에 두는 게 좋아요. 병도 갈색 유리병을 추천해요." },
      { author: "초록서랍", time: "3시간 전", text: "꽃봉오리가 막 벌어지기 직전에 수확하면 향이 더 오래 간다고 들었어요." },
    ],
  },
  {
    id: "first-blend",
    author: "오후의찻잔",
    authorNote: "허브티와 느린 일상이 좋아요",
    time: "1일 전",
    category: "레시피 후기",
    title: "캐모마일과 레몬밤, 오늘의 첫 블렌딩",
    excerpt:
      "따뜻한 캐모마일에 레몬밤을 조금 더해봤어요. 은은한 시트러스 향이 마음을 편안하게 해주네요.",
    body: [
      "레시피 페이지에서 처음으로 나만의 블렌딩을 만들어 봤어요. 캐모마일 2g에 레몬밤 1.2g, 그리고 레몬그라스를 조금 더했어요.",
      "따뜻한 물을 붓자마자 사과 같은 캐모마일 향 위로 은은한 시트러스 향이 올라왔어요. 찻물 색도 예상 수색처럼 맑은 금빛이라 신기했어요.",
      "자기 전에 한 잔 마셨더니 마음이 한결 편안해지더라고요. 다음에는 라벤더를 아주 조금 넣어서 향을 더 부드럽게 만들어 보려고 해요.",
    ],
    tags: ["캐모마일", "레몬밤", "블렌딩", "티타임"],
    likes: 18,
    comments: 5,
    recentComments: [
      { author: "보라정원", time: "20시간 전", text: "라벤더는 정말 조금만 넣는 게 좋아요. 많이 넣으면 쌉쌀해지더라고요." },
      { author: "햇살나무", time: "18시간 전", text: "저도 이 조합으로 저장해 뒀어요. 저녁 티타임에 딱이에요." },
    ],
  },
  {
    id: "rainy-greenhouse",
    author: "숲의기록",
    authorNote: "작은 식물들에게 배우는 것들",
    time: "2일 전",
    category: "일상",
    title: "비 오는 날, 작은 온실에서 보낸 오후",
    excerpt:
      "비 소리를 들으며 온실의 식물들을 둘러봤어요. 촉촉한 공기 속에서 더 싱그러워진 식물들을 보니, 괜히 마음도 차분해지는 하루였습니다.",
    body: [
      "비 소리를 들으며 온실의 식물들을 둘러봤어요. 유리 지붕을 두드리는 빗방울 소리가 생각보다 포근하더라고요.",
      "촉촉한 공기 속에서 잎들이 한층 더 싱그러워 보였어요. 페퍼민트는 향이 더 짙어졌고, 로즈메리는 은빛 잎끝에 물방울을 달고 있었어요.",
      "따뜻한 생강차를 한 잔 들고 오래 앉아 있었어요. 아무것도 하지 않아도 괜찮은 오후, 괜히 마음도 차분해지는 하루였습니다.",
    ],
    tags: ["온실", "비오는날", "생강차", "일상의기록"],
    likes: 31,
    comments: 9,
    recentComments: [
      { author: "초록서랍", time: "2일 전", text: "글만 읽어도 빗소리가 들리는 것 같아요." },
      { author: "오후의찻잔", time: "1일 전", text: "비 오는 날 생강차라니, 완벽한 조합이에요." },
    ],
  },
  {
    id: "chamomile-bloom",
    author: "햇살나무",
    authorNote: "꽃이 피는 계절을 기다리는 사람",
    time: "3일 전",
    category: "식물 자랑",
    title: "올해도 어김없이 핀 카모마일",
    excerpt: "작년보다 더 풍성하게 피어난 카모마일이에요. 작은 꽃인데도, 볼 때마다 기분이 환해져요.",
    body: [
      "작년보다 더 풍성하게 피어난 카모마일이에요. 씨앗이 떨어진 자리에서 저절로 싹이 나서, 올해는 화분 두 개가 꽃으로 가득해졌어요.",
      "작은 꽃인데도 볼 때마다 기분이 환해져요. 아침 햇살을 받으면 노란 꽃심이 더 또렷해 보여요.",
      "꽃이 활짝 피었을 때 조금씩 따서 말리고 있어요. 이번 겨울에는 직접 키운 카모마일로 차를 마실 수 있을 것 같아요.",
    ],
    tags: ["카모마일", "꽃", "씨앗", "식물자랑"],
    likes: 27,
    comments: 4,
    recentComments: [
      { author: "보라정원", time: "3일 전", text: "저절로 싹이 났다니 너무 기특하네요!" },
      { author: "숲의기록", time: "2일 전", text: "직접 키운 카모마일 차, 생각만 해도 향긋해요." },
    ],
  },
];

export const allPosts = [featuredPost, ...posts];

export function getPost(id: string) {
  return allPosts.find((post) => post.id === id);
}
