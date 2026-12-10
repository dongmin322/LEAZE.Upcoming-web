"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { categories, filterPlants, plants, type Category } from "../catalog";
import { SideTitle } from "../community-page/parts";
import { aromaMetrics, tasteMetrics } from "../recipe-page/blending";
import { Icon, PlantImage, routes } from "../ui";

export default function HerbBrowser() {
  const [category, setCategory] = useState<Category>("전체");
  const [query, setQuery] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = filterPlants(category).filter((plant) => {
    const text =
      `${plant.name} ${plant.english} ${plant.scientific} ${plant.category} ${plant.taste} ${plant.aroma} ${plant.notes.join(" ")}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  // Links from the home page and the header search land here as ?plant=<id>.
  const requested = useSearchParams().get("plant");
  const selected =
    plants.find((plant) => plant.id === requested) ?? visible[0] ?? plants[0];

  return (
    <div className="shell cm-content hb-content" id="plants">
      <div className="cm-toolbar">
        <div className="filters" role="group" aria-label="식물 분류">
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
        <label className="cm-search">
          <span className="sr-only">식물 검색</span>
          <input
            type="search"
            value={query}
            placeholder="식물 이름, 향과 맛 검색..."
            onChange={(event) => setQuery(event.target.value)}
          />
          <Icon name="search" size={16} />
        </label>
        <p className="sr-only" role="status">
          {category} 식물 {visible.length}종
        </p>
      </div>

      {!visible.length && (
        <p className="cm-grid-main lb-empty">
          ‘{query.trim()}’에 맞는 {category === "전체" ? "" : `${category} `}
          식물이 없어요.
        </p>
      )}
      <ul className="cm-grid-main plant-grid hb-grid" hidden={!visible.length}>
        {visible.map((plant) => (
          <li
            key={plant.id}
            className="plant-card"
            data-selected={plant.id === selected.id || undefined}
          >
            <Link
              href={`${routes.herb}?plant=${plant.id}`}
              scroll={false}
              // On narrow screens the detail panel sits below the grid, so bring it into view.
              onClick={() => {
                if (matchMedia("(max-width: 900px)").matches)
                  document.getElementById("plant-detail")?.scrollIntoView({ behavior: "smooth" });
              }}
              aria-current={plant.id === selected.id ? "true" : undefined}
              aria-label={`${plant.name} 상세 보기`}
            >
              <div className="plant-media">
                <PlantImage id={plant.id} name={plant.name} />
                <span className="plant-plus">
                  <Icon name="plus" size={13} />
                </span>
              </div>
              <div className="plant-card-copy">
                <h3>{plant.name}</h3>
                <p className="plant-english" lang="en">
                  {plant.english}
                </p>
                <p className="plant-notes">
                  <span>{plant.notes[0]}</span>
                  <span>{plant.notes[1]}</span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <aside
        id="plant-detail"
        className="cm-sidebar hb-detail"
        aria-labelledby="plant-detail-title"
      >
        <section className="cm-side-card">
          <SideTitle id="plant-detail-title">식물 이야기</SideTitle>
          <div className="hb-detail-photo">
            {/* key: show the new picture at once instead of the old one until it loads. */}
            <PlantImage key={selected.id} id={selected.id} name={selected.name} />
          </div>
          <ul className="cm-tags hb-tags">
            <li>{selected.category}</li>
            <li>사용 부위 · {selected.part}</li>
          </ul>
          <h3 className="hb-name">{selected.name}</h3>
          <p className="plant-english" lang="en">
            {selected.english}
          </p>
          <p className="hb-scientific" lang="la">
            {selected.scientific}
          </p>

          {selected.caution && (
            <div className="hb-caution" role="note" aria-label="주의 및 구분 사항">
              <Icon name="drop" size={14} />
              <div>
                <b>{selected.caution.note}</b>
                {selected.caution.remark && <p>{selected.caution.remark}</p>}
                {selected.caution.source && (
                  <a href={selected.caution.source} target="_blank" rel="noopener noreferrer">
                    참고 자료
                    <span className="sr-only"> (새 창)</span>
                  </a>
                )}
              </div>
            </div>
          )}

          <dl className="hb-facts">
            {(
              [
                ["맛", selected.taste],
                ["향", selected.aroma],
                ["느낌", selected.nuance],
                ["질감", selected.texture],
                ["여운", selected.finish],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <div>
              <dt>수색</dt>
              <dd>
                <span
                  className="hb-swatch"
                  style={{ background: selected.color }}
                  aria-hidden="true"
                />
                {selected.colorName}
              </dd>
            </div>
          </dl>
          <Meters
            title="향의 결"
            rows={aromaMetrics.map(({ key, label }) => [
              label,
              selected.aromaStrengths[key],
            ])}
          />
          <Meters
            title="맛의 균형"
            rows={tasteMetrics.map(({ key, label }) => [
              label,
              selected.tasteStrengths[key],
            ])}
          />

          <Link href={routes.recipe} className="cm-button hb-recipe">
            이 식물로 레시피 만들기
            <Icon name="arrow" size={15} />
          </Link>
        </section>
      </aside>
    </div>
  );
}

function Meters({
  title,
  rows,
}: {
  title: string;
  rows: (readonly [string, number])[];
}) {
  return (
    <div className="hb-meters">
      <h4>{title}</h4>
      <ul>
        {rows.map(([label, value]) => (
          <li key={label}>
            <span>{label}</span>
            <meter
              min={0}
              max={100}
              value={value}
              aria-label={`${label} ${value}`}
            >
              {value}
            </meter>
          </li>
        ))}
      </ul>
    </div>
  );
}
