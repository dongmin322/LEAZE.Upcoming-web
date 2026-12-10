"use client";

import Link from "next/link";
import { useState } from "react";
import { categories, filterPlants, type Category } from "./catalog";
import { Icon, PlantImage, routes, SectionIntro, TextLink } from "./ui";

export default function HerbSection() {
  const [category, setCategory] = useState<Category>("전체");
  const visiblePlants = filterPlants(category).slice(0, 5);
  return (
    <section className="section herb-section" aria-labelledby="herb-title">
      <div className="shell section-layout">
        <SectionIntro
          id="herb-title"
          number="02. Plant encyclopedia"
          title="식물 도감"
          href={routes.herb}
          action="식물 도감 둘러보기"
        >
          다양한 식물의 향과 맛, 이야기를
          <br />
          한 곳에서 만나보세요.
          <br />
          당신의 일상에 스며들 식물을 찾아보세요.
        </SectionIntro>
        <div className="section-content">
          <div className="content-toolbar">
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
            <TextLink href={routes.herb}>모든 식물 보기</TextLink>
          </div>
          <p className="sr-only" role="status">
            {category} 식물 {visiblePlants.length}개 표시
          </p>
          <ul className="plant-grid">
            {visiblePlants.map((plant) => (
              <li key={plant.id} className="plant-card">
                <Link href={`${routes.herb}?plant=${plant.id}`} aria-label={`${plant.name} 상세 보기`}>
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
        </div>
      </div>
    </section>
  );
}
