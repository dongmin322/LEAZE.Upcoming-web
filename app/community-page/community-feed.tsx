"use client";

import { useState } from "react";
import { Icon, ImagePlaceholder } from "../ui";

const categories = ["전체", "일상", "질문", "레시피 후기", "식물 자랑"] as const;
type Category = (typeof categories)[number];

type Post = {
  id: string;
  author: string;
  time: string;
  category: Exclude<Category, "전체">;
  title: string;
  excerpt: string;
  likes: number;
  comments: number;
};

const featured = {
  author: "초록서랍",
  time: "2시간 전",
  category: "식물 자랑",
  title: "창가의 로즈마리에 새잎이 났어요",
  tags: ["로즈마리", "베란다정원", "식물키우기", "일상의기록"],
  likes: 24,
  comments: 8,
} as const;

const posts: Post[] = [
  {
    id: "lavender-drying",
    author: "보라정원",
    time: "5시간 전",
    category: "질문",
    title: "라벤더를 말릴 때 향을 오래 남기는 방법이 있나요?",
    excerpt:
      "올해 처음으로 라벤더를 수확했는데, 말리고 나니 향이 생각보다 빨리 약해지는 것 같아요. 더 오래 향을 보관할 수 있는 방법이 있을까요?",
    likes: 16,
    comments: 12,
  },
  {
    id: "first-blend",
    author: "오후의찻잔",
    time: "1일 전",
    category: "레시피 후기",
    title: "캐모마일과 레몬밤, 오늘의 첫 블렌딩",
    excerpt:
      "따뜻한 캐모마일에 레몬밤을 조금 더해봤어요. 은은한 시트러스 향이 마음을 편안하게 해주네요.",
    likes: 18,
    comments: 5,
  },
  {
    id: "rainy-greenhouse",
    author: "숲의기록",
    time: "2일 전",
    category: "일상",
    title: "비 오는 날, 작은 온실에서 보낸 오후",
    excerpt:
      "비 소리를 들으며 온실의 식물들을 둘러봤어요. 촉촉한 공기 속에서 더 싱그러워진 식물들을 보니, 괜히 마음도 차분해지는 하루였습니다.",
    likes: 31,
    comments: 9,
  },
  {
    id: "chamomile-bloom",
    author: "햇살나무",
    time: "3일 전",
    category: "식물 자랑",
    title: "올해도 어김없이 핀 카모마일",
    excerpt: "작년보다 더 풍성하게 피어난 카모마일이에요. 작은 꽃인데도, 볼 때마다 기분이 환해져요.",
    likes: 27,
    comments: 4,
  },
];

function matches(category: Category, term: string, postCategory: string, text: string) {
  return (
    (category === "전체" || postCategory === category) &&
    (!term || text.toLowerCase().includes(term))
  );
}

function Reactions({ likes, comments }: { likes: number; comments: number }) {
  const [liked, setLiked] = useState(false);
  return (
    <div className="cm-reactions">
      <button
        type="button"
        className="cm-like"
        aria-pressed={liked}
        aria-label={`좋아요 ${likes + (liked ? 1 : 0)}`}
        onClick={() => setLiked(!liked)}
      >
        <Icon name="heart" size={16} />
        {likes + (liked ? 1 : 0)}
      </button>
      <span>
        <Icon name="message" size={15} />
        <span className="sr-only">댓글 </span>
        {comments}
      </span>
    </div>
  );
}

function PostMeta({ author, time, category }: { author: string; time: string; category: string }) {
  return (
    <div className="cm-meta">
      <b>{author}</b>
      <span>{time}</span>
      <span className="cm-meta-category">{category}</span>
    </div>
  );
}

export default function CommunityFeed() {
  const [category, setCategory] = useState<Category>("전체");
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const showFeatured = matches(
    category,
    term,
    featured.category,
    `${featured.title} ${featured.tags.join(" ")}`,
  );
  const visiblePosts = posts.filter((post) =>
    matches(category, term, post.category, `${post.title} ${post.excerpt}`),
  );

  return (
    <>
      <div className="cm-toolbar">
        <div className="filters" role="group" aria-label="이야기 분류">
          {categories.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="cm-actions">
          <label className="cm-search">
            <span className="sr-only">이야기 검색</span>
            <input
              type="search"
              value={query}
              placeholder="이야기 검색..."
              onChange={(event) => setQuery(event.target.value)}
            />
            <Icon name="search" size={16} />
          </label>
          <button type="button" className="cm-write">
            <Icon name="pen" size={16} />
            글쓰기
          </button>
        </div>
      </div>

      <div className="cm-grid-main">
        <a className="cm-notice" href="#notice">
          <Icon name="leaf" size={18} />
          <b>공지</b>
          <span>처음 오셨나요? 함께 지키는 약속</span>
          <Icon name="chevron" size={14} />
        </a>

        <div className="cm-feed" aria-live="polite">
          {showFeatured && (
            <article className="cm-featured">
              <div className="cm-avatar cm-avatar-lg" aria-hidden="true" />
              <div className="cm-featured-body">
                <div className="cm-post-top">
                  <PostMeta {...featured} />
                  <button type="button" className="cm-more" aria-label="더보기">
                    <Icon name="more" size={20} />
                  </button>
                </div>
                <h2>
                  {featured.title}
                  <Icon name="leaf" size={22} />
                </h2>
                <div className="cm-featured-visual">
                  <ImagePlaceholder label="게시글 이미지" />
                  <p>
                    지난봄에 심은 로즈마리가
                    <br />
                    드디어 새잎을 내주었어요.
                    <br />
                    햇살을 받을 때마다 향이 더 진해지는 것 같아
                    <br />
                    아침이 기다려집니다.
                    <br />
                    작은 화분이지만, 제 하루에 큰 기쁨이에요.
                  </p>
                </div>
                <div className="cm-featured-bottom">
                  <ul className="cm-tags" aria-label="태그">
                    {featured.tags.map((tag) => (
                      <li key={tag}>#{tag}</li>
                    ))}
                  </ul>
                  <Reactions likes={featured.likes} comments={featured.comments} />
                </div>
              </div>
            </article>
          )}

          {visiblePosts.map((post) => (
            <article className="cm-row" key={post.id}>
              <div className="cm-avatar" aria-hidden="true" />
              <ImagePlaceholder label="이미지" className="cm-row-photo" />
              <div className="cm-row-copy">
                <div className="cm-post-top">
                  <PostMeta {...post} />
                  <button type="button" className="cm-more" aria-label="더보기">
                    <Icon name="more" size={20} />
                  </button>
                </div>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <Reactions likes={post.likes} comments={post.comments} />
              </div>
            </article>
          ))}

          {!showFeatured && visiblePosts.length === 0 && (
            <p className="cm-empty">조건에 맞는 이야기가 없습니다.</p>
          )}
        </div>

        <nav className="cm-pagination" aria-label="페이지">
          <button type="button" aria-current="page">
            1
          </button>
          <button type="button">2</button>
          <button type="button">3</button>
          <button type="button" aria-label="다음 페이지">
            <Icon name="arrow" size={14} />
          </button>
        </nav>
      </div>
    </>
  );
}
