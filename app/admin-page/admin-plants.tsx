"use client";

import { useEffect, useState } from "react";
import { apiCall } from "../auth";
import botanicals from "../botanicals.json";
import { categories } from "../catalog";
import { imageUrl, uploadImage } from "../community-page/my-posts";
import { SideTitle } from "../community-page/parts";
import { presets } from "../recipe-page/blend-data";
import { photoTypes } from "../recipe-page/blending";
import { PlantImage } from "../ui";
import { dateText } from "./admin-links";

type Plant = (typeof botanicals)[number];
type Data = Omit<Plant, "id">;
// edit: changed fields of a source plant. add: a whole new plant with its photo. delete: a source plant to leave out.
type Change = { id: string; kind: "edit" | "add" | "delete"; image_id: string | null; data: Partial<Data>; updated_at: number; editor: string | null };

// Text fields and their limits: the same as parsePlant in leaze-api.
const textFields: [keyof Data, string, number][] = [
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
const zero = <T extends Record<string, string>>(labels: T) => Object.fromEntries(Object.keys(labels).map((key) => [key, 0])) as Record<keyof T, number>;
const blank: Data = {
  name: "", english: "", category: "잎", part: "", scientific: "", taste: "", aroma: "", nuance: "", texture: "", finish: "",
  colorName: "", color: "#c8a165", aromaStrengths: zero(aromaLabels), tasteStrengths: zero(tasteLabels), caution: null,
};
// The recipe page's presets need their plants, so those cannot be deleted.
const presetPlants = new Set(presets.flatMap((preset) => preset.plantIds));
const sourceIds = new Set(botanicals.map((plant) => plant.id));
const NEW = "";

// Changes live on the server; the site picks them up when it is rebuilt (the deploy reads /api/botanicals).
export default function AdminPlants({ say }: { say: (message: string) => void }) {
  const [changes, setChanges] = useState<Change[]>([]);
  const [query, setQuery] = useState("");
  const [onlyChanged, setOnlyChanged] = useState(false);
  const [selected, setSelected] = useState<string>(botanicals[0].id);

  const refresh = () => apiCall<Change[]>("/api/admin/botanicals").then(setChanges, (error: Error) => say(error.message));
  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const changeOf = (id: string) => changes.find((change) => change.id === id);
  // Source plants with their edits, then the added ones.
  const all: Plant[] = [
    ...botanicals.map((plant) => ({ ...plant, ...changeOf(plant.id)?.data })),
    ...changes.filter((change) => change.kind === "add").map((change) => ({ ...blank, ...change.data, id: change.id }) as Plant),
  ];
  const term = query.trim().toLowerCase();
  const list = all.filter(
    (plant) => (!onlyChanged || changeOf(plant.id)) && (!term || `${plant.name} ${plant.english} ${plant.id}`.toLowerCase().includes(term)),
  );
  const plant = all.find((item) => item.id === selected);
  const done = (message: string, next?: string) => {
    say(message);
    if (next !== undefined) setSelected(next);
    refresh();
  };
  const tag = { edit: "수정됨", add: "추가됨", delete: "삭제 예정" };

  return (
    <div className="ac-split">
      <section className="cm-side-card" aria-labelledby="ac-plants-list-title">
        <SideTitle id="ac-plants-list-title">
          원물 {all.length}종 · 변경 {changes.length}건
        </SideTitle>
        <div className="ac-toolbar">
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="이름·영문·id" aria-label="원물 검색" />
          <label className="ac-check">
            <input type="checkbox" checked={onlyChanged} onChange={(event) => setOnlyChanged(event.target.checked)} /> 변경한 것만
          </label>
          <button type="button" className="cmd-action" aria-pressed={selected === NEW} onClick={() => setSelected(NEW)}>
            + 새 원물
          </button>
        </div>
        <ul className="ac-plants">
          {list.map((item) => {
            const change = changeOf(item.id);
            return (
              <li key={item.id}>
                <button type="button" aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
                  <i style={{ background: item.color }} />
                  <span className={change?.kind === "delete" ? "ac-struck" : undefined}>{item.name}</span>
                  <small>{item.category}</small>
                  {change && <span className="hp-tag">{tag[change.kind]}</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="ac-deploy">
          <p className="mb-caption">저장한 변경은 사이트를 다시 배포해야 도감·레시피에 보여요. 배포는 1~2분 걸려요.</p>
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

      {selected === NEW || !plant ? (
        <PlantForm key="new" value={{ ...blank, id: "" }} onDone={done} say={say} />
      ) : (
        <PlantForm key={`${plant.id}-${changeOf(plant.id)?.updated_at ?? 0}`} value={plant} change={changeOf(plant.id)} onDone={done} say={say} />
      )}
    </div>
  );
}

function PlantForm({
  value,
  change,
  onDone,
  say,
}: {
  value: Plant;
  change?: Change;
  onDone: (message: string, next?: string) => void;
  say: (message: string) => void;
}) {
  const isNew = value.id === NEW;
  const added = change?.kind === "add";
  const deleted = change?.kind === "delete";
  const [draft, setDraft] = useState(value);
  const [imageId, setImageId] = useState<string | null>(change?.image_id ?? null);
  const [uploading, setUploading] = useState(false);
  const set = <K extends keyof Plant>(key: K, next: Plant[K]) => setDraft((old) => ({ ...old, [key]: next }));
  const changed = isNew || JSON.stringify(draft) !== JSON.stringify(value) || imageId !== (change?.image_id ?? null);
  const call = (path: string, method: string, body?: object) =>
    apiCall(`/api/admin/botanicals${path}`, { method, ...(body && { body: JSON.stringify(body) }) });

  return (
    <section className="cm-side-card" aria-labelledby="ac-plant-title">
      <SideTitle id="ac-plant-title">{isNew ? "새 원물 추가" : value.name}</SideTitle>
      <div className="ac-plant-head">
        <div className="ac-plant-photo">
          {imageId ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="plant-photo" src={imageUrl(imageId)} alt={`${draft.name} 사진`} />
          ) : !isNew && !added ? (
            <PlantImage id={value.id} name={value.name} />
          ) : null}
        </div>
        <div className="ac-plant-meta">
          {isNew ? (
            <label className="ac-id">
              <span>id (영문 소문자·숫자·-)</span>
              <input
                value={draft.id}
                required
                pattern="[a-z0-9\-]{1,60}"
                placeholder="예: yuzu-peel"
                onChange={(event) => set("id", event.target.value.toLowerCase())}
              />
            </label>
          ) : (
            <p className="mb-caption">
              id <code>{value.id}</code>
              {change ? ` · ${dateText(change.updated_at)} ${change.editor ?? ""} ${deleted ? "삭제 예정" : added ? "추가" : "수정"}` : " · 원본 그대로"}
            </p>
          )}
          {(isNew || added) && (
            <label className="cmd-action ac-upload">
              {uploading ? "올리는 중…" : imageId ? "사진 바꾸기" : "사진 올리기 (3:4 권장)"}
              <input
                type="file"
                accept={photoTypes.join(",")}
                className="sr-only"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  try {
                    setImageId(await uploadImage(file));
                  } catch (error) {
                    say(error instanceof Error ? error.message : "사진을 올리지 못했어요.");
                  }
                  setUploading(false);
                }}
              />
            </label>
          )}
        </div>
      </div>

      {deleted ? (
        <div className="login-actions">
          <p className="mb-caption">다음 배포 때 도감에서 빠져요.</p>
          <button type="button" className="cmd-action" onClick={() => call(`/${value.id}`, "DELETE").then(() => onDone(`${value.name} 삭제를 취소했어요.`), (e: Error) => say(e.message))}>
            삭제 취소
          </button>
        </div>
      ) : (
        <form
          className="hp-form ac-plant-form"
          onSubmit={async (event) => {
            event.preventDefault();
            const { id, ...data } = draft;
            try {
              if (isNew) {
                if (sourceIds.has(id)) throw new Error("이미 있는 원물 id예요.");
                if (!imageId) throw new Error("새 원물은 사진이 필요해요.");
                await call("", "POST", { id, data, image_id: imageId });
                onDone(`${draft.name}을(를) 추가했어요. '사이트에 반영'을 누르면 공개돼요.`, id);
              } else {
                await call(`/${id}`, "PUT", { data, ...(added && { image_id: imageId }) });
                onDone(`${draft.name} 정보를 저장했어요. '사이트에 반영'을 누르면 공개돼요.`);
              }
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
                  <input value={draft.caution.remark ?? ""} maxLength={100} onChange={(event) => set("caution", { ...draft.caution!, remark: event.target.value || null })} />
                </label>
                <label>
                  <span>출처</span>
                  <input value={draft.caution.source ?? ""} maxLength={100} onChange={(event) => set("caution", { ...draft.caution!, source: event.target.value || null })} />
                </label>
              </>
            )}
          </fieldset>

          <div className="login-actions">
            <button type="submit" className="cmd-action" disabled={!changed || uploading}>
              {isNew ? "추가" : "저장"}
            </button>
            {!isNew && (
              <button type="button" className="cmd-action" disabled={!changed} onClick={() => setDraft(value)}>
                되돌리기
              </button>
            )}
            {change?.kind === "edit" && (
              <button
                type="button"
                className="cmd-action"
                onClick={() =>
                  window.confirm("서버에 저장한 수정을 지우고 원본으로 돌릴까요?") &&
                  call(`/${value.id}`, "DELETE").then(() => onDone(`${value.name}을(를) 원본으로 돌렸어요.`), (e: Error) => say(e.message))
                }
              >
                원본으로
              </button>
            )}
            {!isNew &&
              (presetPlants.has(value.id) ? (
                <span className="mb-caption">레시피 추천 조합에 쓰여 삭제할 수 없어요.</span>
              ) : (
                <button
                  type="button"
                  className="cmd-action cmd-action-danger"
                  onClick={() => {
                    if (!window.confirm(`${value.name}을(를) 도감에서 삭제할까요? ${added ? "추가한 내용이 바로 지워져요." : "다음 배포 때 빠지고, 배포 전에는 취소할 수 있어요."}`)) return;
                    (added ? call(`/${value.id}`, "DELETE") : call(`/${value.id}/remove`, "POST")).then(
                      () => onDone(`${value.name}을(를) ${added ? "지웠어요" : "삭제 예정으로 표시했어요"}.`, added ? botanicals[0].id : undefined),
                      (e: Error) => say(e.message),
                    );
                  }}
                >
                  삭제
                </button>
              ))}
          </div>
        </form>
      )}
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
          <input type="range" min={0} max={100} value={value[key]} onChange={(event) => onChange({ ...value, [key]: Number(event.target.value) })} />
          <b>{value[key]}</b>
        </label>
      ))}
    </fieldset>
  );
}
