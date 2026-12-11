"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, routes } from "../ui";
import { PostImage, PostMeta, Reactions } from "./parts";
import { categories, featuredPost as featured, posts, type Category } from "./posts";

const postHref = (id: string) => `${routes.community}/${id}`;

function matches(category: Category, term: string, postCategory: string, text: string) {
  return (
    (category === "전체" || postCategory === category) &&
    (!term || text.toLowerCase().includes(term))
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
          <Link href={routes.communityWrite} className="cm-write">
            <Icon name="pen" size={16} />
            글쓰기
          </Link>
        </div>
      </div>

      <div className="cm-grid-main">
        <Link className="cm-notice" href={routes.communityRules}>
          <Icon name="leaf" size={18} />
          <b>공지</b>
          <span>처음 오셨나요? 함께 지키는 약속</span>
          <Icon name="chevron" size={14} />
        </Link>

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
                  <Link className="cm-post-link" href={postHref(featured.id)}>
                    {featured.title}
                  </Link>
                  <Icon name="leaf" size={22} />
                </h2>
                <div className="cm-featured-visual">
                  <PostImage id={featured.id} title={featured.title} />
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
              <PostImage id={post.id} title={post.title} className="cm-row-photo" />
              <div className="cm-row-copy">
                <div className="cm-post-top">
                  <PostMeta {...post} />
                  <button type="button" className="cm-more" aria-label="더보기">
                    <Icon name="more" size={20} />
                  </button>
                </div>
                <h3>
                  <Link className="cm-post-link" href={postHref(post.id)}>
                    {post.title}
                  </Link>
                </h3>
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
