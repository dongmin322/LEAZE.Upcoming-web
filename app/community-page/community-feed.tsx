"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon, routes } from "../ui";
import { loadPosts, type MyPost } from "./my-posts";
import { feedOrder, pageButtons, pageCount, pageRange } from "./pagination";
import { PostMeta, PostVisual, Reactions } from "./parts";
import { allPosts, categories, type Category, type Post } from "./posts";

// Posts stored on the server have no build-time page, so they open on the single ?id= page
// (which offers edit and delete when this browser wrote them).
const postHref = (post: Post) =>
  "mine" in post ? `${routes.communityMine}?id=${post.id}` : `${routes.community}/${post.id}`;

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
  // Visitors' posts come from the API after mount; if it is unreachable the samples still show.
  const [mine, setMine] = useState<MyPost[]>([]);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    loadPosts().then(setMine, (reason: Error) => setLoadError(reason.message));
  }, []);
  const term = query.trim().toLowerCase();

  // Newest first (visitors' posts are always newer than the samples, which are already in order),
  // then the most-liked post moves to the top as the featured post of page 1.
  const ordered = feedOrder(
    [...mine, ...allPosts].filter((post) =>
      matches(category, term, post.category, `${post.title} ${post.excerpt} ${post.tags.join(" ")}`),
    ),
  );
  const total = ordered.length;
  const pages = pageCount(total);
  const current = Math.min(page, pages);
  const [start, end] = pageRange(current);
  const featured = start === 0 ? ordered[0] : undefined;
  const visiblePosts = ordered.slice(Math.max(start, featured ? 1 : 0), end);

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
          {featured && (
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
                  <Link className="cm-post-link" href={postHref(featured)}>
                    {featured.title}
                  </Link>
                  <Icon name="leaf" size={22} />
                </h2>
                <div className="cm-featured-visual">
                  <PostVisual post={featured} />
                  <p>{featured.excerpt}</p>
                </div>
                <div className="cm-featured-bottom">
                  <ul className="cm-tags" aria-label="태그">
                    {featured.tags.map((tag) => (
                      <li key={tag}>#{tag}</li>
                    ))}
                  </ul>
                  <Reactions postId={featured.id} likes={featured.likes} comments={featured.comments} />
                </div>
              </div>
            </article>
          )}

          {visiblePosts.map((post) => (
            <article className="cm-row" key={post.id}>
              <div className="cm-avatar" aria-hidden="true" />
              <PostVisual post={post} className="cm-row-photo" />
              <div className="cm-row-copy">
                <div className="cm-post-top">
                  <PostMeta {...post} />
                  <button type="button" className="cm-more" aria-label="더보기">
                    <Icon name="more" size={20} />
                  </button>
                </div>
                <h3>
                  <Link className="cm-post-link" href={postHref(post)}>
                    {post.title}
                  </Link>
                </h3>
                <p>{post.excerpt}</p>
                <Reactions postId={post.id} likes={post.likes} comments={post.comments} />
              </div>
            </article>
          ))}

          {loadError && <p className="cm-empty" role="status">{loadError}</p>}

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
