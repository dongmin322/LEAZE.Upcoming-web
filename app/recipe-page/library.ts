// "서재" storage. Notes live in this browser's localStorage; for a logged-in member every change is
// also sent to the leaze-api Worker, and syncLibrary() pulls the account's notes into a new device.

import {
  blendKey,
  blendTitle,
  distributeAmounts,
  maximumBlendAmount,
  type LibraryNote,
  type PlantCard,
  type PresetCard,
  type RecipeDetails,
} from "./blending";
import { legacyIds } from "./blend-data";
import { apiCall, getToken } from "../auth";

const storageKey = "herba-blend-library";
const noteLimit = 30;
const photoEdge = 960;

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

// Stored data can be edited by anyone with the browser open, so keep only
// well-formed notes and only photos this page produced (JPEG data URLs).
function isNote(value: unknown): value is LibraryNote {
  if (!value || typeof value !== "object") return false;
  const note = value as Record<string, unknown>;
  return (
    typeof note.id === "string" &&
    typeof note.title === "string" &&
    typeof note.key === "string" &&
    isStringList(note.plantIds) &&
    (note.presetId === null || typeof note.presetId === "string") &&
    typeof note.saved === "boolean" &&
    ["original", "color", "photo"].includes(note.coverMode as string) &&
    (note.photo === null ||
      (typeof note.photo === "string" && note.photo.startsWith("data:image/jpeg;base64,"))) &&
    Array.isArray(note.amounts) &&
    note.amounts.every((amount) => typeof amount === "number" && Number.isFinite(amount)) &&
    (note.memo === undefined || typeof note.memo === "string") &&
    (note.survey === undefined ||
      (typeof note.survey === "object" &&
        note.survey !== null &&
        Object.values(note.survey).every((answer) => typeof answer === "string")))
  );
}

export function loadNotes(): LibraryNote[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(value)) return [];
    // Notes saved before the studio moved to the encyclopedia list use the old ids.
    return value
      .filter(isNote)
      .slice(0, noteLimit)
      .map((note) => {
        const plantIds = note.plantIds.map((id) => legacyIds[id] ?? id);
        return { ...note, plantIds, key: blendKey(plantIds, note.presetId) };
      });
  } catch {
    return [];
  }
}

function storeNotes(notes: LibraryNote[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(notes));
  } catch {
    throw new Error("브라우저 저장 공간이 부족해 저장하지 못했습니다.");
  }
  pushNotes(notes);
}

// ponytail: fire-and-forget; a failed push (offline, too many photos) is retried by the next save or sync.
function pushNotes(notes: LibraryNote[]) {
  if (getToken()) apiCall("/api/me/library", { method: "PUT", body: JSON.stringify({ notes }) }).catch(() => {});
}

// Merges the account's notes with this browser's: the account's version wins for the same recipe, and
// recipes only this browser has are added and sent up. Visitors who are not logged in skip it.
// ponytail: a recipe deleted on one device comes back from another device that still has it; track deletions if that bites.
export async function syncLibrary() {
  if (!getToken()) return;
  const remote = await apiCall<{ notes: unknown }>("/api/me/library").catch(() => null);
  if (!remote) return;
  const server = Array.isArray(remote.notes) ? remote.notes.filter(isNote) : [];
  const local = loadNotes();
  const merged = [...server, ...local.filter((note) => !server.some((item) => item.key === note.key))].slice(0, noteLimit);
  try {
    localStorage.setItem(storageKey, JSON.stringify(merged));
  } catch {
    return;
  }
  if (merged.length !== server.length || remote.notes === null) pushNotes(merged);
}

// Downscale the photo so several covers fit in localStorage.
export async function readPhoto(file: File) {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("사진 파일 형식을 확인해 주세요.");
  const scale = Math.min(1, photoEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

type Change =
  | { action: "save"; saved: boolean; amounts: number[]; details?: RecipeDetails }
  | { action: "cover"; mode: LibraryNote["coverMode"]; photo?: string };

// Mirrors the prototype API: returns the updated list, or throws a message.
export function applyChange(
  notes: LibraryNote[],
  plants: PlantCard[],
  preset: PresetCard | null,
  plantIds: string[],
  change: Change,
) {
  const ids = preset ? preset.plantIds : plantIds;
  if (!ids.length || ids.some((id) => !plants.some((plant) => plant.id === id)))
    throw new Error("선택한 식물 중 일부를 찾지 못했습니다.");
  const key = blendKey(ids, preset?.id);
  const note = notes.find((item) => item.key === key);
  const rest = notes.filter((item) => item.key !== key);

  if (change.action === "save") {
    const total = change.amounts.reduce((sum, amount) => sum + amount, 0);
    if (change.amounts.length !== ids.length || total > maximumBlendAmount + 1e-9)
      throw new Error("원물 양은 0.1g 단위, 합계 5.0g 이하로 입력해 주세요.");
    if (change.saved && ids.length < 2)
      throw new Error("레시피는 원물 2종 이상일 때 저장할 수 있어요.");
    if (!change.saved && note && !note.photo && note.coverMode !== "color") {
      storeNotes(rest);
      return rest;
    }
  }
  if (!note && notes.length >= noteLimit)
    throw new Error("서재에 저장할 수 있는 레시피 수를 초과했습니다.");
  if (change.action === "cover" && change.mode === "photo" && !change.photo && !note?.photo)
    throw new Error("표지로 사용할 사진을 선택해 주세요.");

  const selected = ids.flatMap((id) => plants.find((plant) => plant.id === id) ?? []);
  const next: LibraryNote = {
    id: note?.id ?? crypto.randomUUID(),
    key,
    title: preset?.title ?? blendTitle(selected),
    plantIds: ids,
    presetId: preset?.id ?? null,
    saved: note?.saved ?? false,
    coverMode: note?.coverMode ?? "original",
    photo: note?.photo ?? null,
    amounts: note?.amounts ?? distributeAmounts(ids.length),
  };
  if (change.action === "save") {
    next.saved = change.saved;
    next.amounts = change.amounts;
    if (change.details) {
      const { title, memo, survey, photo } = change.details;
      next.title = title;
      next.memo = memo;
      next.survey = survey;
      // No photo attached: the cover shows the blend's tea color instead.
      next.photo = photo ?? next.photo;
      next.coverMode = photo ? "photo" : "color";
    }
  } else {
    next.coverMode = change.mode;
    if (change.photo) next.photo = change.photo;
  }
  const updated = [next, ...rest];
  storeNotes(updated);
  return updated;
}
