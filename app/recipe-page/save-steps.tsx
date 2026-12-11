"use client";

import { useState } from "react";
import { Icon } from "../ui";
import { photoLimit, photoTypes, type RecipeDetails } from "./blending";
import { readPhoto } from "./library";

// The survey asked before a recipe goes into the library. Answers are stored with the note.
export const survey = [
  { id: "time", question: "이 블렌딩은 언제 마시고 싶나요?", options: ["아침", "오후", "저녁", "잠들기 전"] },
  { id: "mood", question: "어떤 기분일 때 어울릴까요?", options: ["차분하고 싶을 때", "상쾌하고 싶을 때", "지쳤을 때", "설레는 날"] },
  { id: "taste", question: "완성된 향과 맛은 마음에 드나요?", options: ["아주 좋아요", "좋아요", "보통이에요", "아쉬워요"] },
] as const;

const steps = ["이미지 첨부", "내용 작성", "설문"];

// Three steps inside the save popup: optional photo, title and memo, then the survey.
export default function SaveSteps({
  defaultTitle,
  onSave,
  onCancel,
}: {
  defaultTitle: string;
  onSave: (details: RecipeDetails) => boolean;
  onCancel: () => void;
}) {
  const [step, setStep] = useState(0);
  const [photo, setPhoto] = useState<string | null>(null);
  const [title, setTitle] = useState(defaultTitle);
  const [memo, setMemo] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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

  const surveyDone = survey.every(({ id }) => answers[id]);
  const canNext = step === 0 ? !busy : step === 1 ? title.trim().length > 0 : surveyDone;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!canNext) return;
        if (step < steps.length - 1) {
          setStep(step + 1);
          return;
        }
        onSave({ title: title.trim(), memo: memo.trim(), survey: answers, photo });
      }}
    >
      <ol className="mb-5 grid grid-cols-3 gap-1.5 text-[11px]" aria-label="저장 단계">
        {steps.map((label, index) => (
          <li
            key={label}
            aria-current={index === step ? "step" : undefined}
            className={`rounded-full border px-2 py-1.5 text-center ${index === step ? "border-olive bg-olive text-cream" : index < step ? "border-[#b6af8d] bg-[#efe5d2] text-ink" : "border-rule text-muted"}`}
          >
            {index < step ? "✓ " : `${index + 1}. `}
            {label}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="grid gap-3">
          <p className="text-xs leading-relaxed text-muted">
            직접 우린 차의 사진을 첨부하면 서재의 표지로 쓰여요. 사진 없이 다음 단계로 넘어가도 괜찮아요.
          </p>
          <label className="grid min-h-44 cursor-pointer place-items-center overflow-hidden rounded-md border border-dashed border-[#c9b99d] bg-[#f8eedc] text-sm text-muted hover:border-olive">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="첨부한 레시피 사진" className="max-h-60 w-full object-cover" />
            ) : (
              <span className="flex items-center gap-2">
                <Icon name="camera" /> {busy ? "사진을 불러오고 있어요…" : "사진 선택하기"}
                <span className="text-[10px]">5 MB 이하</span>
              </span>
            )}
            <input
              type="file"
              accept={photoTypes.join(",")}
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void pickPhoto(file);
                event.target.value = "";
              }}
            />
          </label>
          {photo && (
            <button type="button" onClick={() => setPhoto(null)} className="justify-self-start text-xs text-olive underline">
              사진 빼기
            </button>
          )}
        </div>
      )}

      {step === 1 && (
        <div className="grid gap-3 text-sm">
          <label className="grid gap-1.5">
            <span className="text-xs font-medium">레시피 이름</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              maxLength={40}
              className="rounded-md border border-rule bg-[#fbf6ec] px-3 py-2 outline-none focus:border-olive"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-xs font-medium">
              레시피 이야기 <span className="font-normal text-muted">(선택)</span>
            </span>
            <textarea
              value={memo}
              onChange={(event) => setMemo(event.target.value)}
              rows={5}
              maxLength={500}
              placeholder="우리는 시간, 물 온도, 이 조합을 고른 이유를 적어 보세요."
              className="resize-none rounded-md border border-rule bg-[#fbf6ec] px-3 py-2 outline-none focus:border-olive"
            />
            <span className="justify-self-end text-[10px] text-muted">{memo.length} / 500</span>
          </label>
        </div>
      )}

      {step === 2 && (
        <div className="grid gap-4">
          {survey.map(({ id, question, options }) => (
            <fieldset key={id} className="grid gap-2">
              <legend className="mb-2 text-sm font-medium">{question}</legend>
              <div className="grid grid-cols-2 gap-1.5">
                {options.map((option) => (
                  <label
                    key={option}
                    className={`cursor-pointer rounded-md border px-3 py-2 text-xs has-focus-visible:outline-2 ${answers[id] === option ? "border-olive bg-[#e9e3cf] font-semibold" : "border-rule bg-[#f8eedc] hover:border-[#9c9875]"}`}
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
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-xs text-[#9a3b2c]">
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => (step ? setStep(step - 1) : onCancel())}
          className="rounded-full border border-[#b3a286] px-4 py-2 text-xs hover:bg-[#e6d9c1]"
        >
          {step ? "이전" : "취소"}
        </button>
        <button
          type="submit"
          disabled={!canNext}
          className="flex items-center gap-2 rounded-full bg-[#393225] px-5 py-2 text-xs text-cream hover:bg-olive disabled:opacity-50"
        >
          {step < steps.length - 1 ? (
            <>
              다음 <Icon name="arrow" size={13} />
            </>
          ) : (
            <>
              서재에 저장 <Icon name="bookmark" size={13} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
