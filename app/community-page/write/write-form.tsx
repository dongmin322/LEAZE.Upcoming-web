"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, ImagePlaceholder, routes } from "../../ui";
import { loadDraft, saveMyPost, type Draft } from "../my-posts";
import { categories } from "../posts";

const blank: Draft = { category: "일상", title: "", body: "", tags: "" };

// Posts are saved in this browser (see my-posts.ts). With ?edit=<id> the form edits that post.
export default function WriteForm() {
  const router = useRouter();
  const editId = useSearchParams().get("edit");
  const [draft, setDraft] = useState<Draft>(blank);
  const [error, setError] = useState("");
  useEffect(() => {
    const saved = editId ? loadDraft(editId) : null;
    if (saved) setDraft(saved);
  }, [editId]);
  const set = (field: keyof Draft) => (event: { target: { value: string } }) =>
    setDraft((current) => ({ ...current, [field]: event.target.value }));

  return (
    <form
      className="hp-form"
      onSubmit={(event) => {
        event.preventDefault();
        try {
          saveMyPost(draft, editId ?? undefined);
          router.push(editId ? `${routes.communityMine}?id=${editId}` : routes.community);
        } catch (reason) {
          setError(reason instanceof Error ? reason.message : "이야기를 저장하지 못했어요.");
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
        <span className="doc-label">사진</span>
        <ImagePlaceholder label="사진 첨부 (준비 중)" className="doc-upload" />
      </div>
      <div className="hp-form-wide hp-form-foot">
        <p role="status">
          {error || (
            <>
              올리기 전에{" "}
              <Link href={routes.communityRules} className="doc-inline-link">
                함께 지키는 약속
              </Link>
              을 확인해 주세요. 이야기는 이 브라우저에 저장돼요.
            </>
          )}
        </p>
        <button type="submit" className="cm-button">
          <Icon name="pen" size={15} />
          {editId ? "수정 완료" : "이야기 올리기"}
        </button>
      </div>
    </form>
  );
}
