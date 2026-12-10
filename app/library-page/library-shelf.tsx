"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SideTitle } from "../community-page/parts";
import { plants } from "../recipe-page/blend-data";
import { blendColor, type LibraryNote } from "../recipe-page/blending";
import { loadNotes } from "../recipe-page/library";
import { Icon, ImagePlaceholder, routes } from "../ui";

export default function LibraryShelf() {
  // Notes live in this browser's localStorage (see recipe-page/library.ts), so read them after mount.
  const [notes, setNotes] = useState<LibraryNote[] | null>(null);
  useEffect(() => setNotes(loadNotes().filter((note) => note.saved)), []);

  const usedPlants = new Set(notes?.flatMap((note) => note.plantIds));
  const favorite = [...usedPlants]
    .map((id) => ({ id, count: notes!.filter((note) => note.plantIds.includes(id)).length }))
    .sort((a, b) => b.count - a.count)[0];
  const favoriteName = plants.find((plant) => plant.id === favorite?.id)?.name;

  return (
    <div className="shell cm-content lb-content" id="shelf">
      <div className="cm-toolbar">
        <h2 className="lb-heading">
          저장한 레시피 <b>{notes?.length ?? 0}</b>
        </h2>
        <Link href={routes.recipe} className="cm-write">
          <Icon name="plus" size={15} />
          새 레시피
        </Link>
      </div>

      <div className="cm-grid-main">
        {notes === null ? null : notes.length ? (
          <ul className="lb-grid">
            {notes.map((note) => {
              const recipePlants = note.plantIds.flatMap((id) => plants.find((plant) => plant.id === id) ?? []);
              const total = note.amounts.reduce((sum, amount) => sum + amount, 0);
              return (
                <li key={note.id} className="plant-card lb-card">
                  <div className="lb-cover">
                    {note.coverMode === "photo" && note.photo ? (
                      // Covers are JPEG data URLs the recipe page made; next/image cannot optimise them.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={note.photo} alt={`${note.title} 표지`} />
                    ) : note.coverMode === "color" ? (
                      <span
                        className="lb-color"
                        style={{ background: blendColor(recipePlants, note.amounts) }}
                        aria-hidden="true"
                      />
                    ) : (
                      <ImagePlaceholder label="레시피 표지" />
                    )}
                  </div>
                  <div className="lb-card-copy">
                    <h3>{note.title}</h3>
                    <p>{recipePlants.map(({ name }) => name).join(" · ")}</p>
                    <span className="lb-amount">
                      <Icon name="drop" size={12} />
                      {total.toFixed(1)}g · {recipePlants.length}종
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="lb-empty">
            <Icon name="bookmark" size={26} />
            <p>
              아직 서재에 담긴 레시피가 없어요.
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
              <dt>저장한 레시피</dt>
              <dd>{notes?.length ?? 0}</dd>
            </div>
            <div>
              <dt>함께한 식물</dt>
              <dd>{usedPlants.size}</dd>
            </div>
            <div>
              <dt>자주 고른 식물</dt>
              <dd>{favoriteName ?? "—"}</dd>
            </div>
          </dl>
        </section>

        <section className="cm-side-card cm-challenge" aria-labelledby="library-note-title">
          <SideTitle id="library-note-title">서재 안내</SideTitle>
          <ImagePlaceholder label="안내 이미지" className="cm-challenge-photo" />
          <p>
            레시피는 이 브라우저에 저장돼요.
            <br />
            표지와 비율은 레시피 페이지의
            <br />
            ‘나의 서재’에서 바꿀 수 있어요.
          </p>
        </section>
      </aside>
    </div>
  );
}
