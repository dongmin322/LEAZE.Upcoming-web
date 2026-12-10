// What the header (GNB) search looks through, depending on the current page.
//   home        → each menu's description section on the home page
//   community   → community posts (title, body, tags, author)
//   herb page   → plants
// Any other page falls back to the home behaviour (find a menu).
// When a new page needs its own search, add a scope here and map it in searchScope().

import { plants } from "./catalog";
import { allPosts } from "./community-page/posts";
import { routes } from "./ui";

export type SearchResult = { key: string; href: string; title: string; detail: string };

export type SearchScope = {
  label: string;
  placeholder: string;
  empty: string;
  // Results shown before anything is typed.
  suggestions: SearchResult[];
  search: (terms: string[]) => SearchResult[];
};

const maxResults = 6;

function matchAll(text: string, terms: string[]) {
  const haystack = text.toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

// Menu descriptions, written to match the sections on the home page.
const menuEntries = [
  {
    key: "recipe",
    title: "레시피",
    href: "/#recipe-title",
    detail: "나만의 블렌딩 티, 가상의 레시피",
    keywords: "좋아하는 꽃과 허브를 선택하고 향과 맛의 조화를 통해 세상에 하나뿐인 레시피 블렌딩 티 차 만들기",
  },
  {
    key: "herb",
    title: "식물 도감",
    href: "/#herb-title",
    detail: "다양한 식물의 향과 맛, 이야기",
    keywords: "식물 도감 꽃 허브 열매 잎 뿌리 향신료 한 곳에서 일상에 스며들 식물 찾기",
  },
  {
    key: "community",
    title: "커뮤니티",
    href: "/#community-title",
    detail: "이야기와 기록",
    keywords: "식물과 함께하는 사람들의 이야기 계절의 기록 일상 속 작은 발견 게시판 글쓰기",
  },
  {
    key: "library",
    title: "서재",
    href: routes.library,
    detail: "나와 이웃이 저장한 레시피를 모아보는 공간",
    keywords: "서재 저장 보관 즐겨찾기 내 레시피 이웃 레시피 북마크",
  },
];

const menuResults = menuEntries.map(({ key, title, href, detail }) => ({ key, title, href, detail }));

const menuScope: SearchScope = {
  label: "메뉴 검색",
  placeholder: "찾고 싶은 메뉴나 내용을 입력하세요",
  empty: "일치하는 메뉴가 없습니다.",
  suggestions: menuResults,
  search: (terms) =>
    menuEntries
      .filter((entry) => matchAll(`${entry.title} ${entry.detail} ${entry.keywords}`, terms))
      .map(({ key, title, href, detail }) => ({ key, title, href, detail })),
};

const postScope: SearchScope = {
  label: "이야기 검색",
  placeholder: "게시물 제목, 내용, 태그로 검색하세요",
  empty: "일치하는 이야기가 없습니다.",
  suggestions: [],
  search: (terms) =>
    allPosts
      .filter((post) =>
        matchAll(
          `${post.title} ${post.excerpt} ${post.body.join(" ")} ${post.tags.join(" ")} ${post.author} ${post.category}`,
          terms,
        ),
      )
      .slice(0, maxResults)
      .map((post) => ({
        key: post.id,
        href: `${routes.community}/${post.id}`,
        title: post.title,
        detail: `${post.category} · ${post.author}`,
      })),
};

const plantScope: SearchScope = {
  label: "식물 검색",
  placeholder: "식물 이름, 분류, 향과 맛으로 검색하세요",
  empty: "일치하는 식물이 없습니다.",
  suggestions: [],
  search: (terms) =>
    plants
      .filter((plant) =>
        matchAll(
          `${plant.name} ${plant.english} ${plant.scientific} ${plant.category} ${plant.taste} ${plant.aroma} ${plant.notes.join(" ")}`,
          terms,
        ),
      )
      .slice(0, maxResults)
      .map((plant) => ({
        key: plant.id,
        href: `${routes.herb}?plant=${plant.id}`,
        title: `${plant.name} · ${plant.english}`,
        detail: `${plant.category} · ${plant.taste} · ${plant.aroma}`,
      })),
};

// pathname comes from usePathname(): no base path, maybe a trailing slash.
export function searchScope(pathname: string): SearchScope {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === routes.community || path.startsWith(`${routes.community}/`)) return postScope;
  if (path === routes.herb || path.startsWith(`${routes.herb}/`)) return plantScope;
  return menuScope;
}

export function runSearch(scope: SearchScope, query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return terms.length ? scope.search(terms) : scope.suggestions;
}
