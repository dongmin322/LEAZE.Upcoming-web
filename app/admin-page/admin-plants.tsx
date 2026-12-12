"use client";

import { useEffect, useState } from "react";
import { apiCall } from "../auth";
import botanicals from "../botanicals.json";
import { categories } from "../catalog";
import { SideTitle } from "../community-page/parts";
import { PlantImage } from "../ui";
import { dateText } from "./admin-links";

type Plant = (typeof botanicals)[number];
type Edit = { id: string; data: Partial<Plant>; updated_at: number; editor: string | null };

// Text fields and their limits: the same as parsePlant in leaze-api.
const textFields: [keyof Plant, string, number][] = [
  ["name", "이름", 20],
  ["english", "영문 이름", 40],
  ["scientific", "학명", 60],
  ["part", "사용 부위", 20],
  ["taste", "맛", 30],
  ["aroma", "향", 40],
  ["nuance", "느낌", 20],
  ["texture", "질감", 20],
  ["finish", "여운", 30],
  ["colorName", "우린 색 이름", 20],
];
const aromaLabels = { floral: "꽃", citrus: "시트러스", fruity: "과일", herbGreen: "허브·풀", spice: "향신료", woodyRoasted: "나무·볶은", sweet: "단 향" };
const tasteLabels = { sweetness: "단맛", acidity: "신맛", bitterness: "쓴맛", astringency: "떫은맛", body: "바디감" };

// Saved edits live on the server; the site picks them up when it is rebuilt (the deploy reads /api/botanicals).
export default function AdminPlants({ say }: { say: (message: string) => void }) {
  const [edits, setEdits] = useState<Edit[]>([]);
  const [query, setQuery] = useState("");
  const [onlyEdited, setOnlyEdited] = useState(false);
  const [selected, setSelected] = useState<string>(botanicals[0].id);

  const refresh = () => apiCall<Edit[]>("/api/admin/botanicals").then(setEdits, (error: Error) => say(error.message));
  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const editOf = (id: string) => edits.find((edit) => edit.id === id);
  const current = (plant: Plant): Plant => ({ ...plant, ...editOf(plant.id)?.data });
  const term = query.trim().toLowerCase();
  const list = botanicals.filter(
    (plant) =>
      (!onlyEdited || editOf(plant.id)) &&
      (!term || `${plant.name} ${plant.english} ${plant.id}`.toLowerCase().includes(term)),
  );
  const plant = botanicals.find((item) => item.id === selected)!;

  return (
    <div className="ac-split">
      <section className="cm-side-card" aria-labelledby="ac-plants-list-title">
        <SideTitle id="ac-plants-list-title">원물 {botanicals.length}종 · 수정 {edits.length}건</SideTitle>
        <div className="ac-toolbar">
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="이름·영문·id" aria-label="원물 검색" />
          <label className="ac-check">
            <input type="checkbox" checked={onlyEdited} onChange={(event) => setOnlyEdited(event.target.checked)} /> 수정한 것만
          </label>
        </div>
        <ul className="ac-plants">
          {list.map((item) => (
            <li key={item.id}>
              <button type="button" aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
                <i style={{ background: current(item).color }} />
                {current(item).name}
                <small>{item.category}</small>
                {editOf(item.id) && <span className="hp-tag">수정됨</span>}
              </button>
            </li>
          ))}
        </ul>
        <div className="ac-deploy">
          <p className="mb-caption">저장한 수정은 사이트를 다시 배포해야 도감·레시피에 보여요. 배포는 1~2분 걸려요.</p>
          <button
            type="button"
            className="cmd-action"
            onClick={() =>
              window.confirm("지금 사이트를 다시 배포할까요?") &&
              apiCall("/api/admin/deploy", { method: "POST" }).then(
                () => say("배포를 시작했어요. 1~2분 뒤 사이트에 반영돼요."),
                (error: Error) => say(error.message),
              )
            }
          >
            사이트에 반영
          </button>
        </div>
      </section>

      <PlantForm
        key={`${plant.id}-${editOf(plant.id)?.updated_at ?? 0}`}
        source={plant}
        value={current(plant)}
        edit={editOf(plant.id)}
        onSaved={(message) => {
          say(message);
          refresh();
        }}
        say={say}
      />
    </div>
  );
}

function PlantForm({
  source,
  value,
  edit,
  onSaved,
  say,
}: {
  source: Plant;
  value: Plant;
  edit?: Edit;
  onSaved: (message: string) => void;
  say: (message: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const set = <K extends keyof Plant>(key: K, next: Plant[K]) => setDraft((old) => ({ ...old, [key]: next }));
  const changed = JSON.stringify(draft) !== JSON.stringify(value);

  return (
    <section className="cm-side-card" aria-labelledby="ac-plant-title">
      <SideTitle id="ac-plant-title">{value.name}</SideTitle>
      <div className="ac-plant-head">
        <div className="ac-plant-photo">
          <PlantImage id={source.id} name={source.name} />
        </div>
        <p className="mb-caption">
          id <code>{source.id}</code>
          {edit ? ` · ${dateText(edit.updated_at)} ${edit.editor ?? ""} 수정` : " · 원본 그대로"}
        </p>
      </div>
      <form
        className="hp-form ac-plant-form"
        onSubmit={async (event) => {
          event.preventDefault();
          // Everything editable goes up, so the stored edit is the whole entry as the admin saw it.
          const { id: _id, ...data } = draft;
          try {
            await apiCall(`/api/admin/botanicals/${source.id}`, { method: "PUT", body: JSON.stringify({ data }) });
            onSaved(`${draft.name} 정보를 저장했어요. '사이트에 반영'을 누르면 공개돼요.`);
          } catch (error) {
            say(error instanceof Error ? error.message : "저장하지 못했어요.");
          }
        }}
      >
        <div className="ac-fields">
          {textFields.map(([key, label, max]) => (
            <label key={key}>
              <span>{label}</span>
              <input value={draft[key] as string} maxLength={max} required onChange={(event) => set(key, event.target.value as never)} />
            </label>
          ))}
          <label>
            <span>분류</span>
            <select value={draft.category} onChange={(event) => set("category", event.target.value)}>
              {categories
                .filter((item) => item !== "전체")
                .map((item) => (
                  <option key={item}>{item}</option>
                ))}
            </select>
          </label>
          <label>
            <span>우린 색</span>
            <input type="color" value={draft.color} onChange={(event) => set("color", event.target.value)} />
          </label>
        </div>

        <Scale title="향의 세기" labels={aromaLabels} value={draft.aromaStrengths} onChange={(next) => set("aromaStrengths", next)} />
        <Scale title="맛의 세기" labels={tasteLabels} value={draft.tasteStrengths} onChange={(next) => set("tasteStrengths", next)} />

        <fieldset className="ac-fields">
          <legend>주의 사항 (비우면 없음)</legend>
          <label>
            <span>내용</span>
            <input
              value={draft.caution?.note ?? ""}
              maxLength={40}
              placeholder="예: 카페인 함유"
              onChange={(event) =>
                set("caution", event.target.value ? { note: event.target.value, remark: draft.caution?.remark ?? null, source: draft.caution?.source ?? null } : null)
              }
            />
          </label>
          {draft.caution && (
            <>
              <label>
                <span>설명</span>
                <input
                  value={draft.caution.remark ?? ""}
                  maxLength={100}
                  onChange={(event) => set("caution", { ...draft.caution!, remark: event.target.value || null })}
                />
              </label>
              <label>
                <span>출처</span>
                <input
                  value={draft.caution.source ?? ""}
                  maxLength={100}
                  onChange={(event) => set("caution", { ...draft.caution!, source: event.target.value || null })}
                />
              </label>
            </>
          )}
        </fieldset>

        <div className="login-actions">
          <button type="submit" className="cmd-action" disabled={!changed}>
            저장
          </button>
          <button type="button" className="cmd-action" disabled={!changed} onClick={() => setDraft(value)}>
            되돌리기
          </button>
          {edit && (
            <button
              type="button"
              className="cmd-action cmd-action-danger"
              onClick={() =>
                window.confirm("서버에 저장한 수정을 지우고 원본으로 돌릴까요?") &&
                apiCall(`/api/admin/botanicals/${source.id}`, { method: "DELETE" }).then(
                  () => onSaved(`${source.name}을(를) 원본으로 돌렸어요. '사이트에 반영'을 누르면 공개돼요.`),
                  (error: Error) => say(error.message),
                )
              }
            >
              원본으로
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

function Scale<T extends Record<string, number>>({
  title,
  labels,
  value,
  onChange,
}: {
  title: string;
  labels: Record<keyof T, string>;
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <fieldset className="ac-scale">
      <legend>{title} (0~100)</legend>
      {(Object.keys(labels) as (keyof T & string)[]).map((key) => (
        <label key={key}>
          <span>{labels[key]}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={value[key]}
            onChange={(event) => onChange({ ...value, [key]: Number(event.target.value) })}
          />
          <b>{value[key]}</b>
        </label>
      ))}
    </fieldset>
  );
}
