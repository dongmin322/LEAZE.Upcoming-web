"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SideTitle } from "../community-page/parts";
import { plants } from "../recipe-page/blend-data";
import { blendColor, recipeStory } from "../recipe-page/blending";
import { loadNotes, syncLibrary } from "../recipe-page/library";
import { asset, Icon, routes } from "../ui";
import { sharedRecipes } from "./shared-recipes";

const tabs = ["전체", "내 레시피", "이웃의 레시피"] as const;
type Tab = (typeof tabs)[number];

type ShelfItem = {
  id: string;
  title: string;
  author: string | null; // null = saved in this browser by the visitor
  plantIds: string[];
  amounts: number[];
  cover: { photo: string } | { color: true } | null;
  likes?: number;
  memo?: string;
};

export default function LibraryShelf() {
  const [tab, setTab] = useState<Tab>("전체");
  // Own notes live in this browser's localStorage (see recipe-page/library.ts), so read them after mount,
  // and again once a member's notes have been synced from the account.
  const [mine, setMine] = useState<ShelfItem[] | null>(null);
  useEffect(() => {
    const show = () =>
      setMine(
        loadNotes()
          .filter((note) => note.saved)
          .map((note) => ({
            id: note.id,
            title: note.title,
            author: null,
            plantIds: note.plantIds,
            amounts: note.amounts,
            memo: note.memo,
            cover:
              note.coverMode === "photo" && note.photo
                ? { photo: note.photo }
                : note.coverMode === "color"
                  ? { color: true }
                  : null,
          })),
      );
    show();
    syncLibrary().then(show);
  }, []);
  const shared: ShelfItem[] = sharedRecipes.map((recipe) => ({ ...recipe, cover: null }));

  const all = [...(mine ?? []), ...shared];
  const visible = tab === "내 레시피" ? (mine ?? []) : tab === "이웃의 레시피" ? shared : all;

  const counts = new Map<string, number>();
  for (const id of all.flatMap((item) => item.plantIds)) counts.set(id, (counts.get(id) ?? 0) + 1);
  const favoriteId = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
  const favoriteName = plants.find((plant) => plant.id === favoriteId)?.name;

  return (
    <div className="shell cm-content lb-content" id="shelf">
      <div className="cm-toolbar">
        <div className="filters" role="group" aria-label="레시피 보기">
          {tabs.map((value) => (
            <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)}>
              {value}
            </button>
          ))}
        </div>
        <Link href={routes.recipe} className="cm-write">
          <Icon name="plus" size={15} />새 레시피
        </Link>
        <p className="sr-only" role="status">
          {tab} {visible.length}개
        </p>
      </div>

      <div className="cm-grid-main">
        {mine === null && tab === "내 레시피" ? null : visible.length ? (
          <ul className="lb-grid">
            {visible.map((item) => (
              <ShelfCard key={`${item.author ?? "me"}-${item.id}`} item={item} />
            ))}
          </ul>
        ) : (
          <div className="lb-empty">
            <Icon name="bookmark" size={26} />
            <p>
              아직 서재에 담은 내 레시피가 없어요.
              <br />
              레시피 페이지에서 블렌딩을 만들고 저장해 보세요.
            </p>
            <Link className="primary-link" href={routes.recipe}>
              레시피 만들러 가기
              <Icon name="arrow" size={17} />
            </Link>
          </div>
        )}
      </div>

      <aside className="cm-sidebar">
        <section className="cm-side-card" aria-labelledby="library-summary-title">
          <SideTitle id="library-summary-title">서재 한눈에 보기</SideTitle>
          <dl className="lb-stats">
            <div>
              <dt>내 레시피</dt>
              <dd>{mine?.length ?? 0}</dd>
            </div>
            <div>
              <dt>이웃의 레시피</dt>
              <dd>{shared.length}</dd>
            </div>
            <div>
              <dt>가장 많이 쓰인 식물</dt>
              <dd>{favoriteName ?? "—"}</dd>
            </div>
          </dl>
        </section>

        <section className="cm-side-card cm-challenge" aria-labelledby="library-note-title">
          <SideTitle id="library-note-title">서재 안내</SideTitle>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are unoptimized anyway */}
          <img
            src={asset("/library/library-guide.jpg")}
            alt="라벤더, 캐모마일, 레몬밤을 그린 세 장의 레시피 카드"
            className="post-photo cm-challenge-photo"
            loading="lazy"
            decoding="async"
          />
          <p>
            로그인하면 내 레시피가 계정에 함께 저장돼요.
            <br />
            표지와 비율은 레시피 페이지의
            <br />
            ‘서재’에서 바꿀 수 있어요.
          </p>
        </section>
      </aside>
    </div>
  );
}

function ShelfCard({ item }: { item: ShelfItem }) {
  const recipePlants = item.plantIds.flatMap((id) => plants.find((plant) => plant.id === id) ?? []);
  const total = item.amounts.reduce((sum, amount) => sum + amount, 0);
  const story = recipeStory(item.memo, recipePlants);
  return (
    <li className="plant-card lb-card">
      <div className="lb-cover">
        {item.cover && "photo" in item.cover ? (
          // Covers are JPEG data URLs the recipe page made; next/image cannot optimise them.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.cover.photo} alt={`${item.title} 표지`} />
        ) : (
          // No photo: the blend's tea color (수색) fills the cover.
          <span
            className="lb-color"
            style={{ background: blendColor(recipePlants, item.amounts) }}
            aria-hidden="true"
          />
        )}
        <span className="lb-owner" data-mine={item.author === null || undefined}>
          {item.author ?? "내 레시피"}
        </span>
      </div>
      <div className="lb-card-copy">
        <h3>{item.title}</h3>
        <p>{recipePlants.map(({ name }) => name).join(" · ")}</p>
        <div className="lb-story">
          {story.memo && <p className="lb-memo">{story.memo}</p>}
          <ul>
            {story.plants.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="lb-card-meta">
          <span className="lb-amount">
            <Icon name="drop" size={12} />
            {total.toFixed(1)}g · {recipePlants.length}종
          </span>
          {item.likes !== undefined && (
            <span className="lb-likes">
              <Icon name="heart" size={12} />
              <span className="sr-only">좋아요 </span>
              {item.likes}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
