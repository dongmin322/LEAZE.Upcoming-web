import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, ImagePlaceholder, routes } from "../../ui";
import { PostMeta, Reactions, SideTitle } from "../parts";
import { allPosts, getPost } from "../posts";
import Comments from "./comments";

// Static export: one page per post is generated at build time.
export const dynamicParams = false;

export function generateStaticParams() {
  return allPosts.map((post) => ({ postId: post.id }));
}

type Props = { params: Promise<{ postId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).postId);
  return post
    ? { title: `${post.title} · 커뮤니티 · Herba & Recipe`, description: post.excerpt }
    : {};
}

const postHref = (id: string) => `${routes.community}/${id}`;

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).postId);
  if (!post) notFound();
  const index = allPosts.indexOf(post);
  const previous = allPosts[index - 1];
  const next = allPosts[index + 1];
  const others = allPosts.filter((item) => item.id !== post.id).slice(0, 3);

  return (
    <main className="cm-page">
      <div className="shell cmd-layout">
        <nav className="cmd-breadcrumb" aria-label="현재 위치">
          <Link href={routes.community}>커뮤니티</Link>
          <span aria-hidden="true">›</span>
          <span>{post.category}</span>
        </nav>

        <article className="cm-side-card cmd-article" aria-labelledby="post-title">
          <header className="cmd-head">
            <div className="cm-avatar cm-avatar-lg" aria-hidden="true" />
            <PostMeta {...post} />
          </header>
          <h1 id="post-title">
            {post.title}
            <Icon name="leaf" size={24} />
          </h1>
          <div className="cmd-photo">
            <ImagePlaceholder label="게시글 이미지" />
          </div>
          <div className="cmd-body">
            {post.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="cm-featured-bottom">
            <ul className="cm-tags" aria-label="태그">
              {post.tags.map((tag) => (
                <li key={tag}>#{tag}</li>
              ))}
            </ul>
            <Reactions likes={post.likes} comments={post.comments} />
          </div>
          <p className="cmd-temp-note">
            임시 페이지예요. 본문과 댓글은 화면 구성을 위한 예시 내용입니다.
          </p>
        </article>

        <Comments postId={post.id} total={post.comments} recent={post.recentComments} />

        <nav className="cmd-pager" aria-label="이전·다음 이야기">
          {previous ? (
            <Link href={postHref(previous.id)}>
              <span>이전 이야기</span>
              {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={postHref(next.id)} className="cmd-pager-next">
              <span>다음 이야기</span>
              {next.title}
            </Link>
          )}
        </nav>

        <aside className="cmd-aside">
          <section className="cm-side-card" aria-labelledby="author-title">
            <SideTitle id="author-title">작성자</SideTitle>
            <div className="cmd-author">
              <div className="cm-avatar cm-avatar-xl" aria-hidden="true" />
              <p>
                <b>{post.author}</b>
                <span>{post.authorNote}</span>
              </p>
            </div>
          </section>
          <section className="cm-side-card" aria-labelledby="others-title">
            <SideTitle id="others-title" more={`${routes.community}#stories`}>
              다른 이야기
            </SideTitle>
            <ul className="cmd-others">
              {others.map((item) => (
                <li key={item.id}>
                  <Link href={postHref(item.id)}>
                    <span className="cmd-others-category">{item.category}</span>
                    <b>{item.title}</b>
                    <span>
                      {item.author} · {item.time}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <Link href={routes.community} className="cm-button cmd-back">
            <Icon name="back" size={15} />
            목록으로
          </Link>
        </aside>
      </div>
    </main>
  );
}
