"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { loadMe, loginHref, signupHref } from "../../auth";
import { Icon, routes } from "../../ui";
import { imageUrl, loadDraft, saveMyPost, uploadImage, type Draft } from "../my-posts";
import { categories } from "../posts";

const blank: Draft = { category: "일상", title: "", body: "", tags: "", image_id: null };

// Posts are saved on the server (see my-posts.ts) and need login. With ?edit=<id> the form edits that post.
export default function WriteForm() {
  const router = useRouter();
  const editId = useSearchParams().get("edit");
  const [draft, setDraft] = useState<Draft>(blank);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  // The form shows only to a member; others go to login or signup and come back here (?next=).
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const here = editId ? `${routes.communityWrite}?edit=${editId}` : routes.communityWrite;
    loadMe().then((me) => {
      if (!me) router.replace(loginHref(here));
      else if (!me.signedUp) router.replace(signupHref(here));
      else setReady(true);
    });
  }, [editId, router]);
  useEffect(() => {
    if (editId) loadDraft(editId).then((saved) => saved && setDraft(saved));
  }, [editId]);
  const set = (field: keyof Draft) => (event: { target: { value: string } }) =>
    setDraft((current) => ({ ...current, [field]: event.target.value }));

  if (!ready) return null;

  return (
    <>
      <form
        className="hp-form"
        onSubmit={async (event) => {
          event.preventDefault();
          setSaving(true);
          try {
            const id = await saveMyPost(draft, editId ?? undefined);
            router.push(`${routes.communityMine}?id=${id}`);
          } catch (reason) {
            setError(reason instanceof Error ? reason.message : "이야기를 저장하지 못했어요.");
            setSaving(false);
          }
        }}
      >
        <label>
          <span>분류</span>
          <select name="category" value={draft.category} onChange={set("category")}>
            {categories.slice(1).map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>
        <label>
          <span>태그</span>
          <input name="tags" value={draft.tags} onChange={set("tags")} placeholder="#로즈마리 #베란다정원" maxLength={60} />
        </label>
        <label className="hp-form-wide">
          <span>제목</span>
          <input
            name="title"
            value={draft.title}
            onChange={set("title")}
            required
            maxLength={60}
            placeholder="이야기의 제목을 적어 주세요"
          />
        </label>
        <label className="hp-form-wide">
          <span>내용</span>
          <textarea
            name="body"
            value={draft.body}
            onChange={set("body")}
            required
            rows={8}
            maxLength={3000}
            placeholder="식물과 함께한 순간을 들려주세요"
          />
        </label>
        <div className="hp-form-wide">
          <span className="doc-label">사진 (1장, 선택)</span>
          {draft.image_id ? (
            <div className="write-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(draft.image_id)} alt="첨부한 사진" />
              <button type="button" className="cmd-action" onClick={() => setDraft((current) => ({ ...current, image_id: null }))}>
                <Icon name="close" size={14} />
                사진 빼기
              </button>
            </div>
          ) : (
            <label className="doc-upload write-upload">
              <Icon name="image" size={20} />
              {uploading ? "사진을 올리는 중이에요..." : "사진 고르기 (JPEG·PNG, 긴 변 960px로 줄여 올려요)"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={uploading}
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  setUploading(true);
                  setError("");
                  try {
                    const id = await uploadImage(file);
                    setDraft((current) => ({ ...current, image_id: id }));
                  } catch (reason) {
                    setError(reason instanceof Error ? reason.message : "사진을 올리지 못했어요.");
                  }
                  setUploading(false);
                }}
              />
            </label>
          )}
        </div>
        <div className="hp-form-wide hp-form-foot">
          <p role="status">
            {error || (
              <>
                올리기 전에{" "}
                <Link href={routes.communityRules} className="doc-inline-link">
                  함께 지키는 약속
                </Link>
                을 확인해 주세요. 올린 이야기는 모두에게 보이고, 수정·삭제는 내 계정으로 언제든 할 수 있어요.
              </>
            )}
          </p>
          <button type="submit" className="cm-button" disabled={saving || uploading}>
            <Icon name="pen" size={15} />
            {editId ? "수정 완료" : "이야기 올리기"}
          </button>
        </div>
      </form>
    </>
  );
}
