"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon, ImagePlaceholder } from "../ui";
import {
  blendColor,
  blendKey,
  blendTitle,
  calculateBlend,
  defaultPlantNames,
  distributeAmounts,
  maximumBlendAmount,
  maximumPlants,
  photoLimit,
  photoTypes,
  type LibraryNote,
  type PlantCard,
  type PresetCard,
} from "./blending";
import { applyChange, loadNotes, readPhoto } from "./library";

const categories = [
  { id: "all", label: "ALL", name: "전체" },
  { id: "flower", label: "FLOWER", name: "꽃" },
  { id: "herb", label: "HERB", name: "허브" },
  { id: "fruit", label: "FRUIT", name: "열매" },
  { id: "spice", label: "SPICE", name: "향신료" },
] as const;

const tasteDetails = {
  sweetness: "차를 마실 때 느껴지는 달콤함의 정도입니다.",
  acidity: "입안에서 느껴지는 새콤함의 정도입니다.",
  bitterness: "혀에 느껴지는 쌉쌀함의 정도입니다.",
  astringency: "입안이 마르거나 조여 드는 듯한 느낌의 정도입니다.",
  body: "차가 입안을 채우는 무게감과 질감의 정도입니다.",
};

function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`font-display text-[11px] font-semibold tracking-[.23em] uppercase text-[#7f6c52] ${className}`}
    >
      {children}
    </p>
  );
}

function TeaColor({ color, large = false }: { color: string; large?: boolean }) {
  return (
    <div
      className={`rc-tea-field ${large ? "rc-tea-field-large" : ""}`}
      style={{ "--tea": color } as CSSProperties}
      aria-label={`예상 수색 ${color}`}
      role="img"
    >
      <div className="rc-tea-saucer">
        <div className="rc-tea-bowl" />
      </div>
    </div>
  );
}

function amountMap(ids: string[], values = distributeAmounts(ids.length)) {
  return Object.fromEntries(ids.map((id, index) => [id, values[index] ?? 0]));
}

function TasteScale({ value }: { value: number }) {
  const displayValue = value < 10 ? 0 : Math.round(value / 10) * 10;
  return (
    <div className="flex items-center gap-1" aria-label={`${value}%`}>
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.max(0, Math.min(1, displayValue / 20 - index));
        return (
          <span
            key={index}
            className="h-2.5 w-4 overflow-hidden rounded-[2px] border border-[#b7a688]"
            style={{
              background: `linear-gradient(90deg, #8b7656 ${fill * 100}%, #ede2ce ${fill * 100}%)`,
            }}
          />
        );
      })}
    </div>
  );
}

function shuffled<T>(values: T[]) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function Modal({
  title,
  label,
  onClose,
  children,
}: {
  title: string;
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
      className="m-auto w-[min(92vw,490px)] max-w-none overflow-visible rounded-xl border border-rule bg-paper p-0 text-ink shadow-2xl backdrop:bg-[#221b10]/65"
      aria-label={title}
    >
      <div className="max-h-[82dvh] overflow-auto p-6 sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <Kicker>{label}</Kicker>
            <h2 className="mt-2 font-serif text-[25px]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="grid size-9 place-items-center rounded-full border border-rule hover:bg-paper-dark"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export default function BlendStudio({
  plants,
  presets,
}: {
  plants: PlantCard[];
  presets: PresetCard[];
}) {
  const defaultIds = defaultPlantNames.flatMap(
    (name) => plants.find((plant) => plant.english === name)?.id ?? [],
  );
  const [order, setOrder] = useState(plants);
  const [selectedIds, setSelectedIds] = useState(defaultIds);
  const [amounts, setAmounts] = useState<Record<string, number>>(() => amountMap(defaultIds));
  const [category, setCategory] = useState<(typeof categories)[number]["id"]>("all");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [activePreset, setActivePreset] = useState<PresetCard | null>(null);
  const [notes, setNotes] = useState<LibraryNote[]>([]);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [editing, setEditing] = useState<PresetCard | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const photo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOrder(shuffled(plants));
    setNotes(loadNotes());
  }, [plants]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const getPlants = (ids: string[]) =>
    ids.flatMap((id) => plants.find((plant) => plant.id === id) ?? []);
  const selected = getPlants(selectedIds);
  const tokens = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const eligible = order.filter(
    (plant) =>
      (category === "all" || category === plant.category) &&
      tokens.every((term) =>
        `${plant.name} ${plant.english} ${plant.taste} ${plant.aroma} ${plant.nuance} ${plant.texture} ${plant.finish}`
          .toLocaleLowerCase()
          .includes(term),
      ),
  );
  const visible = showAll || category !== "all" || tokens.length ? eligible : eligible.slice(0, 8);
  const title = activePreset?.title ?? blendTitle(selected);
  const currentKey = blendKey(selectedIds, activePreset?.id);
  const selectedAmounts = selectedIds.map((id) => amounts[id] ?? 0);
  const blendStats = calculateBlend(selected, selectedAmounts);
  const color = blendColor(selected, selectedAmounts);
  const matchNote = (preset: PresetCard) => notes.find((note) => note.presetId === preset.id);
  const currentNote = notes.find((note) => note.key === currentKey);

  function focusSearch() {
    document.getElementById("plants")?.scrollIntoView({ behavior: "smooth" });
    search.current?.focus({ preventScroll: true });
  }

  function togglePlant(plant: PlantCard) {
    if (!selectedIds.includes(plant.id) && selectedIds.length >= maximumPlants) {
      setNotice("원물은 최대 5개까지 선택할 수 있어요.");
      return;
    }
    const next = selectedIds.includes(plant.id)
      ? selectedIds.filter((id) => id !== plant.id)
      : [...selectedIds, plant.id];
    setActivePreset(null);
    setSelectedIds(next);
    setAmounts(amountMap(next));
  }

  function loadRecipe(ids: string[], preset?: PresetCard, recipeAmounts?: number[]) {
    setActivePreset(preset ?? null);
    setSelectedIds(ids);
    setAmounts(amountMap(ids, recipeAmounts));
    setLibraryOpen(false);
    document.getElementById("result")?.scrollIntoView({ behavior: "smooth" });
  }

  function persist(change: () => LibraryNote[], message: string) {
    try {
      setNotes(change());
      setNotice(message);
      return true;
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "변경을 저장하지 못했습니다.");
      return false;
    }
  }

  function saveRecipe(
    ids: string[],
    preset: PresetCard | null,
    saved: boolean,
    recipeAmounts = ids.map((id) => amounts[id] ?? 0),
  ) {
    persist(
      () => applyChange(notes, plants, preset, ids, { action: "save", saved, amounts: recipeAmounts }),
      saved ? "나의 서재에 레시피를 저장했어요." : "서재에서 레시피를 제거했어요.",
    );
  }

  function changeAmount(id: string, nextAmount: number) {
    const amount = Math.max(0, Math.min(maximumBlendAmount, Math.round(nextAmount * 10) / 10));
    const total = selectedIds.reduce(
      (sum, plantId) => sum + (plantId === id ? amount : (amounts[plantId] ?? 0)),
      0,
    );
    if (total > maximumBlendAmount + 1e-9) {
      setNotice("원물 합계는 5.0g을 넘을 수 없어요.");
      return false;
    }
    setAmounts((current) => ({ ...current, [id]: amount }));
    return true;
  }

  async function saveCover(mode: LibraryNote["coverMode"], file?: File) {
    if (!editing || pending) return;
    if (file && (!photoTypes.includes(file.type) || file.size > photoLimit)) {
      setNotice("5 MB 이하의 JPG, PNG, WebP 사진을 선택해 주세요.");
      return;
    }
    setPending(true);
    try {
      const image = file ? await readPhoto(file) : undefined;
      const done = persist(
        () => applyChange(notes, plants, editing, editing.plantIds, { action: "cover", mode, photo: image }),
        "추천 레시피의 표지를 바꿨어요.",
      );
      if (done) setEditing(null);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "사진을 불러오지 못했습니다.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="bg-paper text-ink">
      <section
        aria-labelledby="recipe-hero-title"
        className="relative isolate flex min-h-[440px] items-center overflow-hidden bg-[#262217] text-cream sm:min-h-[466px] xl:min-h-[505px]"
      >
        <div className="rc-hero-shade absolute inset-0 -z-10" />
        <div className="mx-auto grid w-full max-w-[1440px] items-center gap-8 px-[6%] py-10 md:grid-cols-[.9fr_1.1fr]">
          <div>
            <p className="mb-3 text-[10px] font-medium tracking-[.33em] text-[#efdfc5]" lang="en">
              PLANTS FOR A CALM DAY
            </p>
            <p className="font-script text-[40px] leading-[1.12] text-[#e9cda4] sm:text-[47px]" lang="en">
              Blend your own story
            </p>
            <h1
              id="recipe-hero-title"
              className="mt-3 font-serif text-[clamp(33px,4vw,58px)] leading-[1.29] font-medium tracking-[-.06em] text-[#fff8ec]"
            >
              식물이 건네는 향으로
              <br />
              당신만의 레시피를
            </h1>
            <p className="mt-5 text-[13px] leading-[1.85] text-[#f3eadb]/90 sm:text-[14px]">
              꽃과 허브가 만들어내는 다채로운 향과 맛,
              <br />
              오늘의 기분에 어울리는 블렌딩 티를 만들어보세요.
            </p>
            <a
              href="#plants"
              className="mt-7 inline-flex min-h-11 items-center gap-6 rounded-[4px] bg-[#f4ead9] px-6 py-3 text-[13px] font-medium text-ink transition-colors hover:bg-white"
            >
              레시피 만들기 <Icon name="arrow" size={16} />
            </a>
          </div>
          <div className="hidden aspect-[1.65] overflow-hidden rounded-md border border-dashed border-[#d4bd98]/50 md:block">
            <ImagePlaceholder label="히어로 이미지" className="bg-[#f3e8d5]/8 text-[#d6cab2]" />
          </div>
        </div>
      </section>

      <section
        id="plants"
        aria-labelledby="plants-heading"
        className="rc-paper rc-plant-paper relative isolate scroll-mt-4 pb-8"
      >
        <div className="mx-auto max-w-[1440px] px-[4.4%] pt-8">
          <div className="flex flex-wrap items-end justify-between gap-x-7 gap-y-3 px-[2%]">
            <div>
              <Kicker>01 / Make your recipe</Kicker>
              <h2
                id="plants-heading"
                className="mt-2 font-serif text-[clamp(24px,2.65vw,40px)] leading-[1.34] font-medium tracking-[-.06em]"
              >
                식물을 선택해
                <br />
                나만의 블렌딩 티를 만들어보세요.
              </h2>
            </div>
            <p className="pb-1 text-[13px] leading-[1.8] text-muted lg:mr-auto lg:self-end">
              좋아하는 꽃과 허브를 선택하고,
              <br />
              향과 맛의 조화를 미리 경험할 수 있습니다.
            </p>
            <button
              type="button"
              onClick={() => {
                setShowAll(!showAll);
                setCategory("all");
                setQuery("");
              }}
              className="mb-1 inline-flex shrink-0 items-center gap-2 border-b border-[#a8977b] pb-1 text-[12px] hover:text-olive"
            >
              {showAll ? "추천 식물만 보기" : "모든 식물 보기"} <Icon name="arrow" size={14} />
            </button>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-[2%]">
            <div className="flex max-w-full flex-wrap items-center gap-1.5" role="group" aria-label="식물 분류">
              {categories.map(({ id, label, name }) => (
                <button
                  type="button"
                  key={id}
                  aria-label={`${name} (${label})`}
                  aria-pressed={id === category}
                  onClick={() => setCategory(id)}
                  className={`rounded-full px-3.5 py-1.5 text-[10px] tracking-[.07em] sm:px-5 ${id === category ? "bg-[#e7d4bb] font-semibold text-ink" : "text-muted hover:bg-[#e8ddca]"}`}
                >
                  {id === category && (
                    <span aria-hidden className="mr-2 text-[#ac8259]">
                      ·
                    </span>
                  )}
                  {label}
                </button>
              ))}
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-[#cdbfa6] px-3 text-muted focus-within:border-olive sm:w-[255px]">
                <Icon name="search" size={15} className="shrink-0 text-ink" />
                <input
                  ref={search}
                  aria-label="식물 이름, 맛, 향 또는 뉘앙스 검색"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="이름, 맛, 향으로 검색..."
                  className="min-w-0 flex-1 bg-transparent py-1.5 text-[12px] outline-none placeholder:text-[#827460]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="검색어 지우기"
                    className="grid size-6 place-items-center"
                  >
                    <Icon name="close" size={13} />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOrder(shuffled(plants))}
                aria-label="식물 순서 섞기"
                title="식물 순서 섞기"
                className="grid size-[32px] shrink-0 place-items-center rounded-full border border-[#cdbfa6] text-muted hover:bg-paper-dark"
              >
                <Icon name="shuffle" size={15} />
              </button>
            </div>
          </div>
          {visible.length ? (
            <div className="mt-3.5 grid grid-cols-2 gap-2 min-[500px]:grid-cols-4 lg:grid-cols-8">
              {visible.map((plant) => {
                const added = selectedIds.includes(plant.id);
                return (
                  <button
                    key={plant.id}
                    type="button"
                    aria-label={`${plant.name} ${added ? "빼기" : "추가"}`}
                    aria-pressed={added}
                    onClick={() => togglePlant(plant)}
                    className={`group min-w-0 overflow-hidden rounded-[6px] border text-center transition-all hover:-translate-y-0.5 hover:border-[#9c9875] hover:shadow-sm ${added ? "border-[#b6af8d] bg-[#f5ecde]" : "border-[#dfd4c1] bg-[#f1e7d6]/55"}`}
                  >
                    <div className="relative isolate grid aspect-[1.08] w-full place-items-center overflow-hidden bg-[#e9deca]/65">
                      <div className="absolute inset-[8%] grid place-items-center transition-transform duration-300 group-hover:scale-[1.025]">
                        <ImagePlaceholder label="이미지" />
                      </div>
                      <span
                        className={`absolute top-2 right-2 grid size-[21px] place-items-center rounded-full border ${added ? "border-olive bg-olive text-cream" : "border-[#b2a489] bg-[#f5ecde]/65 text-muted"}`}
                      >
                        <Icon name={added ? "check" : "plus"} size={13} />
                      </span>
                    </div>
                    <div className="px-1 py-2.5 sm:py-3">
                      <span className="block truncate font-serif text-[14px] font-semibold">
                        {plant.name}
                      </span>
                      <span className="block truncate font-display text-[13px] leading-tight text-muted">
                        {plant.english}
                      </span>
                      <span className="mt-2 block truncate text-[10px] text-[#786a57]">
                        {plant.taste} <span className="mx-0.5 text-[#aa987d]">|</span> {plant.nuance}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 grid min-h-42 place-content-center gap-3 rounded-lg border border-dashed border-rule text-center text-sm text-muted">
              <p>검색 결과가 없어요. 다른 이름이나 향을 검색해 보세요.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
                className="justify-self-center border-b border-current text-olive"
              >
                필터 초기화
              </button>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between px-[2%] text-[11px] text-muted">
            <span aria-live="polite">
              {selected.length} / {maximumPlants}개 선택
            </span>
            <a href="#result" className="inline-flex items-center gap-2 font-medium text-olive hover:underline">
              내 조합 보기 <Icon name="arrow" size={13} />
            </a>
          </div>
        </div>
      </section>

      <section
        id="result"
        aria-labelledby="result-heading"
        className="rc-paper rc-result-paper relative isolate scroll-mt-4"
      >
        <div className="mx-auto grid max-w-[1440px] gap-5 px-[5.3%] pt-9 pb-11 min-[500px]:grid-cols-[.9fr_1.5fr] lg:grid-cols-[.74fr_1.65fr_1.56fr] lg:gap-4 xl:gap-6">
          <div>
            <Kicker>02 / Your recipe</Kicker>
            <h2 id="result-heading" className="mt-2 font-serif text-[29px] font-medium tracking-[-.05em]">
              당신의 레시피
            </h2>
            <p className="mt-2 text-xs leading-[1.7] text-muted">
              선택한 원물의 향과 맛, 그리고
              <br className="hidden lg:block" /> 감각적인 이야기를 확인해보세요.
            </p>
            <div className="mt-4 rounded-md border border-[#d6c8ae] bg-[#f8efdf]/35 p-3 sm:p-4 lg:mt-6">
              <Kicker>
                Selected{" "}
                <span className="float-right tracking-normal">{String(selected.length).padStart(2, "0")}</span>
              </Kicker>
              {selected.length ? (
                <ul className="mt-2 divide-y divide-[#dbcfb8] border-t border-[#dbcfb8]">
                  {selected.map((plant) => (
                    <li key={plant.id} className="flex items-center gap-2 py-2">
                      <div className="relative grid size-12 shrink-0 place-items-center">
                        <ImagePlaceholder label="" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block truncate font-serif text-[13px] font-medium">{plant.name}</span>
                        <span className="block truncate font-display text-[12px] text-muted">{plant.english}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5 text-[10px] text-muted">
                        <button
                          type="button"
                          aria-label={`${plant.name} 0.1g 줄이기`}
                          onClick={() => changeAmount(plant.id, (amounts[plant.id] ?? 0) - 0.1)}
                          className="grid size-5 place-items-center rounded border border-[#c9b99d] hover:bg-[#e7d9c0]"
                        >
                          −
                        </button>
                        <input
                          key={`${plant.id}:${amounts[plant.id] ?? 0}`}
                          type="number"
                          aria-label={`${plant.name} 양`}
                          min="0"
                          max="5"
                          step="0.1"
                          defaultValue={(amounts[plant.id] ?? 0).toFixed(1)}
                          onBlur={(event) => {
                            const next = Number(event.currentTarget.value);
                            if (!Number.isFinite(next) || !changeAmount(plant.id, next)) {
                              event.currentTarget.value = (amounts[plant.id] ?? 0).toFixed(1);
                            }
                          }}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") event.currentTarget.blur();
                          }}
                          className="w-11 rounded border border-[#c9b99d] bg-[#fff8ea]/70 px-1 py-1 text-right font-display text-xs tabular-nums outline-none focus:border-olive"
                        />
                        <button
                          type="button"
                          aria-label={`${plant.name} 0.1g 늘리기`}
                          onClick={() => changeAmount(plant.id, (amounts[plant.id] ?? 0) + 0.1)}
                          className="grid size-5 place-items-center rounded border border-[#c9b99d] hover:bg-[#e7d9c0]"
                        >
                          +
                        </button>
                        g
                      </div>
                      <button
                        type="button"
                        aria-label={`${plant.name} 제거`}
                        onClick={() => togglePlant(plant)}
                        className="grid size-6 shrink-0 place-items-center rounded-full text-muted hover:bg-[#e5d6bd]"
                      >
                        <Icon name="close" size={13} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  아직 선택한 원물이 없어요. 위에서 식물을 추가해 주세요.
                </p>
              )}
            </div>
          </div>
          <figure className="self-start overflow-hidden rounded-md bg-[#f7eddb]/85 ring-1 ring-rule/55">
            <div className="relative isolate aspect-[1.28] overflow-hidden bg-[#d6c4a5]">
              <TeaColor color={color} large />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-4 text-[#655039]">
                <span className="font-display text-[10px] font-semibold tracking-[.22em]" lang="en">
                  THE COLOR OF YOUR BLEND
                </span>
                <Icon name="drop" size={17} />
              </div>
              {selected.length > 0 && (
                <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-[#e0cbaa]/60 bg-[#f9eedb]/95 px-2.5 py-1.5 text-[#61492f] shadow-sm">
                  <span className="size-3 rounded-full ring-1 ring-black/15" style={{ backgroundColor: color }} />
                  <span className="font-display text-[11px] font-bold tracking-[.14em] uppercase">{color}</span>
                </div>
              )}
            </div>
            <figcaption className="px-4 py-3">
              <h3 className="font-serif text-[18px] leading-tight font-semibold tracking-[-.04em]">
                {selected.length ? title : "나만의 블렌딩을 기다리고 있어요"}
              </h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                {selected.length
                  ? selected.map((plant) => plant.english).join(" · ")
                  : "원물을 고르면 이곳에 예상 수색이 나타납니다."}
              </p>
            </figcaption>
          </figure>
          <div className="min-[500px]:max-lg:col-span-2">
            <div className="mb-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setLibraryOpen(true)}
                className="flex items-center gap-1.5 rounded-full border border-[#b3a286] px-3.5 py-2 text-[11px] hover:bg-[#e6d9c1]"
              >
                <Icon name="bookmark" size={13} /> 나의 서재
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedIds([]);
                  setAmounts({});
                  setActivePreset(null);
                  focusSearch();
                }}
                className="flex items-center gap-1.5 rounded-full border border-[#b3a286] px-3.5 py-2 text-[11px] hover:bg-[#e6d9c1]"
              >
                <Icon name="back" size={13} /> 다시 조합하기
              </button>
              <button
                type="button"
                disabled={selected.length < 2 || pending}
                onClick={() => saveRecipe(selectedIds, activePreset, !currentNote?.saved)}
                className="flex items-center gap-2 rounded-full bg-[#393225] px-4 py-2 text-[11px] text-cream hover:bg-olive disabled:opacity-50"
              >
                {currentNote?.saved ? "저장됨" : "레시피 저장하기"}{" "}
                <Icon name={currentNote?.saved ? "check" : "bookmark"} size={14} />
              </button>
            </div>
            <Kicker>Quantified recipe</Kicker>
            <div className="mt-1 flex items-end justify-between gap-3">
              <h3 className="font-serif text-[22px] font-medium tracking-[-.04em]">블렌드 계산 결과</h3>
              <span className="pb-0.5 font-display text-[10px] tracking-[.12em] text-muted">비율 × 원물 강도</span>
            </div>

            <dl className="mt-3 grid grid-cols-3 gap-1.5">
              <div className="rounded-[4px] border border-[#d8cab1] bg-[#f9f1e3]/70 px-2.5 py-2">
                <dt className="text-[9px] tracking-[.08em] text-muted">원물 합계</dt>
                <dd className="mt-1 font-display text-lg font-semibold tabular-nums">
                  {blendStats.total.toFixed(1)}
                  <span className="ml-0.5 text-[10px] font-medium text-muted">g</span>
                </dd>
              </div>
              <div className="rounded-[4px] border border-[#d8cab1] bg-[#f9f1e3]/70 px-2.5 py-2">
                <dt className="text-[9px] tracking-[.08em] text-muted">원물 수</dt>
                <dd className="mt-1 font-display text-lg font-semibold tabular-nums">
                  {selected.length}
                  <span className="ml-0.5 text-[10px] font-medium text-muted">/ 2–5</span>
                </dd>
              </div>
              <div className="rounded-[4px] border border-[#d8cab1] bg-[#f9f1e3]/70 px-2.5 py-2">
                <dt className="text-[9px] tracking-[.08em] text-muted">저장</dt>
                <dd
                  className={`mt-1 text-[12px] font-semibold ${selected.length >= 2 ? "text-olive" : "text-[#a25f50]"}`}
                >
                  {selected.length >= 2 ? "가능" : "2종 필요"}
                </dd>
              </div>
            </dl>

            {selected.length > 0 ? (
              <>
                <div className="mt-3 overflow-hidden rounded-[4px] border border-[#d8cab1]">
                  <div className="grid grid-cols-[1fr_50px_50px] bg-[#e7dac2]/70 px-3 py-1.5 text-[9px] tracking-[.08em] text-muted">
                    <span>원물</span>
                    <span className="text-right">양</span>
                    <span className="text-right">비율</span>
                  </div>
                  {selected.map((plant, index) => (
                    <div
                      key={plant.id}
                      className="grid grid-cols-[1fr_50px_50px] border-t border-[#dfd2bb] bg-[#faf2e4]/55 px-3 py-1.5 text-[11px]"
                    >
                      <span className="truncate font-medium">{plant.name}</span>
                      <span className="text-right font-display tabular-nums">
                        {selectedAmounts[index].toFixed(1)}g
                      </span>
                      <span className="text-right font-display font-semibold tabular-nums">
                        {blendStats.ratios[index]}%
                      </span>
                    </div>
                  ))}
                </div>

                <section className="mt-3" aria-labelledby="aroma-composition">
                  <div className="flex items-center justify-between gap-2">
                    <h4 id="aroma-composition" className="font-serif text-[13px] font-semibold">
                      향 구성 비중
                    </h4>
                    <p className="text-[10px] text-muted">
                      지배 향 <strong className="text-ink">{blendStats.dominant}</strong> · 보조 향{" "}
                      <strong className="text-ink">{blendStats.supporting}</strong>
                    </p>
                  </div>
                  <div className="mt-2 grid gap-1.5">
                    {blendStats.aromas
                      .filter(({ value }) => value > 0)
                      .map(({ key, label, value }) => (
                        <div key={key} className="grid grid-cols-[68px_1fr_34px] items-center gap-2 text-[10px]">
                          <span className="truncate text-muted">{label}</span>
                          <span className="h-1.5 overflow-hidden rounded-full bg-[#dfd2bb]">
                            <span className="block h-full rounded-full bg-[#7a7656]" style={{ width: `${value}%` }} />
                          </span>
                          <strong className="text-right font-display tabular-nums">{value}%</strong>
                        </div>
                      ))}
                  </div>
                </section>

                <section className="mt-3" aria-labelledby="taste-strengths">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <h4 id="taste-strengths" className="font-serif text-[13px] font-semibold">
                      맛 강도
                    </h4>
                    <span className="text-[10px] text-muted">항목을 눌러 상세 보기</span>
                  </div>
                  <div className="mt-2 grid gap-1">
                    {blendStats.tastes.map(({ key, label, value }) => (
                      <details
                        key={key}
                        name="blend-taste-detail"
                        className="group/taste rounded-[4px] border border-transparent bg-[#f9f1e3]/65 open:border-[#d8cab1] open:bg-[#f9f1e3]"
                      >
                        <summary className="grid min-h-9 cursor-pointer list-none grid-cols-[3rem_1fr_auto_12px] items-center gap-2 rounded-[3px] px-2 text-[11px] hover:bg-[#e7dac2]/45 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-olive [&::-webkit-details-marker]:hidden">
                          <span className="font-medium text-muted">{label}</span>
                          {value < 10 ? (
                            <span className="text-[10px] text-muted">척도 미표시</span>
                          ) : (
                            <TasteScale value={value} />
                          )}
                          <strong className="text-right font-display text-[13px] tabular-nums">{value}%</strong>
                          <Icon
                            name="arrow"
                            size={12}
                            className="rotate-90 text-muted motion-safe:transition-transform group-open/taste:-rotate-90"
                          />
                        </summary>
                        <div className="border-t border-[#dfd2bb] px-2.5 py-2.5">
                          <p className="text-[11px] leading-relaxed break-keep text-muted">{tasteDetails[key]}</p>
                          <table className="mt-2 w-full table-fixed text-[10px] tabular-nums">
                            <caption className="pb-1 text-left font-semibold text-ink">원물별 기여도</caption>
                            <thead className="text-muted">
                              <tr className="border-b border-[#dfd2bb]">
                                <th scope="col" className="w-[37%] py-1 text-left font-medium">
                                  원물
                                </th>
                                <th scope="col" className="py-1 text-right font-medium">
                                  배합 비율
                                </th>
                                <th scope="col" className="py-1 text-right font-medium">
                                  원물 강도
                                </th>
                                <th scope="col" className="py-1 text-right font-medium">
                                  기여도
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {selected.map((plant, index) => {
                                const ratio = blendStats.ratios[index] ?? 0;
                                const strength = plant.tasteStrengths[key];
                                return (
                                  <tr key={plant.id} className="border-b border-[#dfd2bb]/60">
                                    <th scope="row" className="py-1 pr-1 text-left font-medium">
                                      {plant.name}
                                    </th>
                                    <td className="py-1 text-right">{ratio}%</td>
                                    <td className="py-1 text-right">{strength}%</td>
                                    <td className="py-1 text-right font-semibold">
                                      {((ratio * strength) / 100).toFixed(1)}%p
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                          <p className="mt-2 text-[9px] leading-relaxed text-muted">
                            배합 비율과 원물 강도를 곱해 더한 뒤, 맛 강도를 정수 %로 표시합니다.
                          </p>
                        </div>
                      </details>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[10px] text-muted">반 칸은 10% · 10% 미만은 숫자만 표시</p>
                </section>
              </>
            ) : (
              <p className="mt-3 rounded-[4px] border border-dashed border-[#cabb9f] px-4 py-8 text-center text-xs text-muted">
                원물을 선택하면 양·비율·향 구성·맛 강도가 계산됩니다.
              </p>
            )}
            <p className="mt-2 text-[9px] leading-relaxed text-muted">
              원물 양은 0.1g 단위, 합계 최대 5.0g입니다. 합계가 달라도 비율이 같으면 계산 결과는 같습니다.
            </p>
          </div>
        </div>
      </section>

      <section
        id="collection"
        aria-labelledby="collection-heading"
        className="rc-paper rc-collection-paper relative isolate scroll-mt-4"
      >
        <div className="mx-auto max-w-[1440px] px-[4.4%] pt-6 pb-9">
          <div className="flex flex-wrap items-end justify-between gap-3 px-[2%]">
            <div>
              <Kicker className="mb-1">03 / Recipe collection</Kicker>
              <h2 id="collection-heading" className="font-serif text-[29px] font-medium tracking-[-.05em]">
                이런 레시피는 어떠세요?
              </h2>
              <p className="mt-1.5 text-[13px] text-muted">
                계절, 기분, 테마에 맞춘 다양한 블렌딩 티 레시피를 만나보세요.
              </p>
            </div>
            <span className="border-b border-[#a8977b] pb-1 text-xs text-muted">{presets.length}가지 블렌딩</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 min-[500px]:grid-cols-3 lg:grid-cols-5">
            {presets.map((preset) => {
              const note = matchNote(preset);
              const recipePlants = getPlants(preset.plantIds);
              return (
                <article
                  key={preset.id}
                  className="group relative isolate min-h-[185px] overflow-hidden rounded-[5px] bg-[#36271d] text-cream shadow-sm ring-1 ring-[#7b6149]/25 sm:min-h-[198px]"
                >
                  {note?.coverMode === "photo" && note.photo ? (
                    <img
                      src={note.photo}
                      alt={`${preset.title}에 추가한 사진`}
                      className="absolute inset-0 -z-20 size-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  ) : note?.coverMode === "color" ? (
                    <div className="absolute inset-0 -z-20">
                      <TeaColor color={blendColor(recipePlants, note.amounts)} />
                    </div>
                  ) : (
                    <div className="absolute inset-0 -z-20 bg-[#e7dac4] text-ink">
                      <ImagePlaceholder label="레시피 이미지" />
                    </div>
                  )}
                  <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#1f180f] from-2% via-[#241b12]/15 via-50% to-transparent" />
                  <div className="absolute top-2 right-2 z-10 flex gap-1.5">
                    <button
                      type="button"
                      title="표지 바꾸기"
                      aria-label={`${preset.title} 표지 바꾸기`}
                      onClick={() => setEditing(preset)}
                      className="grid size-7 place-items-center rounded-full bg-[#241910]/70 text-cream hover:bg-olive"
                    >
                      <Icon name="camera" size={14} />
                    </button>
                    <button
                      type="button"
                      title={note?.saved ? "저장 해제" : "서재에 저장"}
                      disabled={pending}
                      aria-pressed={Boolean(note?.saved)}
                      aria-label={`${preset.title} ${note?.saved ? "저장 해제" : "저장"}`}
                      onClick={() =>
                        saveRecipe(
                          preset.plantIds,
                          preset,
                          !note?.saved,
                          note?.amounts ?? distributeAmounts(preset.plantIds.length),
                        )
                      }
                      className="grid size-7 place-items-center rounded-full bg-[#241910]/70 text-cream hover:bg-olive"
                    >
                      <Icon
                        name="bookmark"
                        size={14}
                        className={note?.saved ? "fill-[#ebcb9e] text-[#ebcb9e]" : ""}
                      />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadRecipe(preset.plantIds, preset, note?.amounts)}
                    className="absolute inset-0 flex flex-col items-start justify-end px-3 py-3 text-left sm:px-4"
                  >
                    <span className="rounded bg-[#f5ebda] px-2 py-0.5 font-display text-[10px] font-bold tracking-[.12em] text-[#6e5137] uppercase">
                      {preset.mood}
                    </span>
                    <span className="mt-1.5 font-serif text-[15px] font-medium leading-snug tracking-[-.04em] sm:text-[17px]">
                      {preset.title}
                    </span>
                    <span className="mt-1 text-[10px] leading-snug text-[#efdfc8]">
                      {recipePlants.map((plant) => plant.name).join(" · ")}
                    </span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {notice && !editing && !libraryOpen && (
        <div
          role="status"
          className="fixed right-4 bottom-5 left-4 z-40 mx-auto w-fit max-w-[calc(100%-2rem)] rounded-lg bg-[#3f4230] px-5 py-3 text-sm text-cream shadow-xl"
        >
          {notice}
        </div>
      )}

      {libraryOpen && (
        <Modal label="My library" title="나의 서재" onClose={() => setLibraryOpen(false)}>
          <p className="mb-4 text-xs leading-relaxed text-muted">
            이 브라우저에서 저장한 레시피를 다시 확인할 수 있어요.
          </p>
          {notes.some((note) => note.saved) ? (
            <ul className="grid gap-2">
              {notes
                .filter((note) => note.saved)
                .map((note) => {
                  const preset = presets.find(({ id }) => id === note.presetId);
                  const recipePlants = getPlants(note.plantIds);
                  return (
                    <li
                      key={note.id}
                      className="flex items-center gap-2 rounded-md border border-rule bg-[#f9f1e1] px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() => loadRecipe(note.plantIds, preset, note.amounts)}
                        className="flex flex-1 items-center gap-3 py-1 text-left"
                      >
                        <span
                          className="size-6 shrink-0 rounded-full border border-[#a89370]/50"
                          style={{ backgroundColor: blendColor(recipePlants, note.amounts) }}
                        />
                        <span className="flex-1">
                          <span className="block font-serif text-sm font-medium">{note.title}</span>
                          <span className="mt-1 block text-[11px] text-muted">
                            {recipePlants.map(({ name }) => name).join(" · ")}
                          </span>
                        </span>
                        <Icon name="arrow" size={15} />
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => saveRecipe(note.plantIds, preset ?? null, false, note.amounts)}
                        aria-label={`${note.title} 저장 해제`}
                        className="grid size-8 place-items-center rounded-full hover:bg-paper-dark"
                      >
                        <Icon name="close" size={15} />
                      </button>
                    </li>
                  );
                })}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed border-rule px-3 py-7 text-center text-sm text-muted">
              아직 저장한 레시피가 없어요.
            </p>
          )}
          {notice && (
            <p role="status" className="mt-3 text-xs text-olive">
              {notice}
            </p>
          )}
        </Modal>
      )}

      {editing && (
        <Modal
          label="Recipe cover"
          title="레시피 표지 바꾸기"
          onClose={() => {
            if (!pending) setEditing(null);
          }}
        >
          <p className="font-serif text-[17px] font-semibold">{editing.title}</p>
          <p className="mt-1 mb-4 text-xs leading-relaxed text-muted">
            사진을 직접 추가하거나, 원물에서 예상한 찻물의 색만 표시할 수 있어요. 표지는 이 브라우저의
            서재에 저장됩니다.
          </p>
          <div className="grid gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => photo.current?.click()}
              className="flex items-center gap-3 rounded-md border border-rule bg-[#f8eedc] p-3 text-sm hover:border-olive"
            >
              <Icon name="camera" /> 사진 추가하기 <span className="ml-auto text-[10px] text-muted">5 MB 이하</span>
            </button>
            <input
              ref={photo}
              type="file"
              accept={photoTypes.join(",")}
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void saveCover("photo", file);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={pending}
              onClick={() => void saveCover("color")}
              className="flex items-center gap-3 rounded-md border border-rule bg-[#f8eedc] p-3 text-sm hover:border-olive"
            >
              <Icon name="drop" /> 수색만 표시하기{" "}
              <span
                className="ml-auto size-4 rounded-full border border-rule"
                style={{
                  backgroundColor: blendColor(
                    getPlants(editing.plantIds),
                    matchNote(editing)?.amounts ?? distributeAmounts(editing.plantIds.length),
                  ),
                }}
              />
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => void saveCover("original")}
              className="flex items-center gap-3 rounded-md border border-rule bg-[#f8eedc] p-3 text-sm hover:border-olive"
            >
              <Icon name="leaf" /> 기본 표지로 되돌리기
            </button>
          </div>
          {(pending || notice) && (
            <p role="status" className="mt-3 text-xs text-olive">
              {pending ? "표지를 저장하고 있어요…" : notice}
            </p>
          )}
        </Modal>
      )}
    </main>
  );
}
