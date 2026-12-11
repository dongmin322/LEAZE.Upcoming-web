"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, routes } from "../ui";
import { pageButtons, pageCount, pageRange } from "./pagination";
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
  const [page, setPage] = useState(1);
  const term = query.trim().toLowerCase();
  const showFeatured = matches(
    category,
    term,
    featured.category,
    `${featured.title} ${featured.tags.join(" ")}`,
  );
  const matchingPosts = posts.filter((post) =>
    matches(category, term, post.category, `${post.title} ${post.excerpt}`),
  );
  // The featured post (when it matches) is the first item of page 1.
  const total = matchingPosts.length + (showFeatured ? 1 : 0);
  const pages = pageCount(total);
  const current = Math.min(page, pages);
  const [start, end] = pageRange(current);
  const offset = showFeatured ? 1 : 0;
  const featuredHere = showFeatured && start === 0;
  const visiblePosts = matchingPosts.slice(Math.max(0, start - offset), end - offset);

  function goTo(next: number) {
    setPage(next);
    document.getElementById("community-feed")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <div className="cm-toolbar">
        <div className="filters" role="group" aria-label="이야기 분류">
          {categories.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => {
                setCategory(value);
                setPage(1);
              }}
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
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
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

        <div className="cm-feed" id="community-feed" aria-live="polite">
          {featuredHere && (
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

          {total === 0 && (
            <p className="cm-empty">조건에 맞는 이야기가 없습니다.</p>
          )}
        </div>

        {total > 0 && (
          <nav className="cm-pagination" aria-label="페이지">
            {pages > 1 && (
              <button type="button" aria-label="이전 페이지" disabled={current === 1} onClick={() => goTo(current - 1)}>
                <Icon name="back" size={14} />
              </button>
            )}
            {pageButtons(current, pages).map((number) => (
              <button
                key={number}
                type="button"
                aria-current={number === current ? "page" : undefined}
                onClick={() => goTo(number)}
              >
                {number}
              </button>
            ))}
            {pages > 1 && (
              <button type="button" aria-label="다음 페이지" disabled={current === pages} onClick={() => goTo(current + 1)}>
                <Icon name="arrow" size={14} />
              </button>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
