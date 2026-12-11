"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "../ui";
import { photoLimit, photoTypes, recipeStory, type PlantCard, type RecipeDetails } from "./blending";
import { readPhoto } from "./library";

// Optional survey asked in the save popup. Answers are stored with the note.
// `brew` (the checkbox under the survey) records interest in a real tea for later planning.
export const survey = [
  { id: "time", question: "이 블렌딩은 언제 마시고 싶나요?", options: ["아침", "오후", "저녁", "잠들기 전"] },
  { id: "mood", question: "어떤 기분일 때 어울릴까요?", options: ["차분하고 싶을 때", "상쾌하고 싶을 때", "지쳤을 때", "설레는 날"] },
  { id: "taste", question: "완성된 향과 맛은 마음에 드나요?", options: ["아주 좋아요", "좋아요", "보통이에요", "아쉬워요"] },
] as const;

function Part({ title, optional, children }: { title: string; optional?: boolean; children: ReactNode }) {
  return (
    <section className="grid gap-2 border-t border-[#dbcfb8] pt-4 first:border-t-0 first:pt-0">
      <h3 className="text-sm font-semibold">
        {title} {optional && <span className="text-xs font-normal text-muted">(선택)</span>}
      </h3>
      {children}
    </section>
  );
}

// One screen: photo (falls back to the tea color), name and story, optional survey.
export default function SaveForm({
  defaultTitle,
  plants,
  color,
  onSave,
  onCancel,
}: {
  defaultTitle: string;
  plants: PlantCard[];
  color: string;
  onSave: (details: RecipeDetails) => boolean;
  onCancel: () => void;
}) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [title, setTitle] = useState(defaultTitle);
  const [memo, setMemo] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const story = recipeStory(memo, plants);

  async function pickPhoto(file: File) {
    setError("");
    if (!photoTypes.includes(file.type) || file.size > photoLimit) {
      setError("5 MB 이하의 JPG, PNG, WebP 사진을 선택해 주세요.");
      return;
    }
    setBusy(true);
    try {
      setPhoto(await readPhoto(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "사진을 불러오지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (busy || !title.trim()) return;
        onSave({ title: title.trim(), memo: memo.trim(), survey: answers, photo });
      }}
    >
      <Part title="이미지" optional>
        <div className="flex items-center gap-3">
          <label className="relative grid size-24 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-md border border-[#c9b99d] hover:border-olive">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="첨부한 레시피 사진" className="size-full object-cover" />
            ) : (
              <span className="size-full" style={{ background: color }} aria-hidden="true" />
            )}
            <span className="absolute right-1 bottom-1 grid size-6 place-items-center rounded-full bg-[#241910]/70 text-cream">
              <Icon name="camera" size={13} />
            </span>
            <input
              type="file"
              aria-label="레시피 사진 첨부"
              accept={photoTypes.join(",")}
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void pickPhoto(file);
                event.target.value = "";
              }}
            />
          </label>
          <div className="grid gap-1 text-xs leading-relaxed text-muted">
            <p>
              {busy
                ? "사진을 불러오고 있어요…"
                : photo
                  ? "첨부한 사진이 서재의 표지가 돼요."
                  : "사진을 첨부하지 않으면 블렌딩의 수색이 표지가 돼요."}
            </p>
            <p className="text-[10px]">JPG, PNG, WebP · 5 MB 이하</p>
            {photo && (
              <button type="button" onClick={() => setPhoto(null)} className="justify-self-start text-olive underline">
                사진 빼고 수색으로
              </button>
            )}
          </div>
        </div>
      </Part>

      <Part title="내용">
        <label className="grid gap-1.5 text-sm">
          <span className="text-xs text-muted">레시피 이름</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            maxLength={40}
            className="rounded-md border border-rule bg-[#fbf6ec] px-3 py-2 outline-none focus:border-olive"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="text-xs text-muted">
            레시피 이야기 <span className="text-[10px]">(선택 · {memo.length}/500)</span>
          </span>
          <textarea
            value={memo}
            onChange={(event) => setMemo(event.target.value)}
            rows={3}
            maxLength={500}
            placeholder="우리는 시간, 물 온도, 이 조합을 고른 이유를 적어 보세요."
            className="resize-none rounded-md border border-rule bg-[#fbf6ec] px-3 py-2 outline-none focus:border-olive"
          />
        </label>
        <div className="rounded-md bg-[#efe5d2] px-3 py-2.5 text-[11px] leading-relaxed text-muted">
          <p className="mb-1 font-semibold text-ink">서재에 보여질 내용</p>
          {story.memo && <p className="mb-1.5 whitespace-pre-line text-ink">{story.memo}</p>}
          <ul>
            {story.plants.map((line) => (
              <li key={line}>· {line}</li>
            ))}
          </ul>
        </div>
      </Part>

      <Part title="설문" optional>
        {survey.map(({ id, question, options }) => (
          <fieldset key={id} className="grid gap-1.5">
            <legend className="mb-1.5 text-xs">{question}</legend>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {options.map((option) => (
                <label
                  key={option}
                  className={`cursor-pointer rounded-md border px-2 py-1.5 text-center text-[11px] has-focus-visible:outline-2 ${answers[id] === option ? "border-olive bg-[#e9e3cf] font-semibold" : "border-rule bg-[#f8eedc] hover:border-[#9c9875]"}`}
                >
                  <input
                    type="radio"
                    name={id}
                    value={option}
                    checked={answers[id] === option}
                    onChange={() => setAnswers((current) => ({ ...current, [id]: option }))}
                    className="sr-only"
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <label className="mt-1 flex cursor-pointer items-start gap-2.5 rounded-md border border-rule bg-[#f8eedc] px-3 py-2.5 has-checked:border-olive has-checked:bg-[#e9e3cf]">
          <input
            type="checkbox"
            checked={answers.brew === "yes"}
            onChange={(event) =>
              setAnswers(({ brew: _, ...rest }) => (event.target.checked ? { ...rest, brew: "yes" } : rest))
            }
            className="mt-0.5 size-4 shrink-0 accent-[#4d5538]"
          />
          <span className="grid gap-0.5 text-xs">
            이 한 잔을 실제로 우려 보고 싶다
            <small className="text-[10px] text-muted">아직 판매하지 않으며, 체크는 취향의 기록으로만 남는다</small>
          </span>
        </label>
      </Part>

      {error && (
        <p role="alert" className="text-xs text-[#9a3b2c]">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-[#b3a286] px-4 py-2 text-xs hover:bg-[#e6d9c1]"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={busy || !title.trim()}
          className="flex items-center gap-2 rounded-full bg-[#393225] px-5 py-2 text-xs text-cream hover:bg-olive disabled:opacity-50"
        >
          서재에 저장 <Icon name="bookmark" size={13} />
        </button>
      </div>
    </form>
  );
}
