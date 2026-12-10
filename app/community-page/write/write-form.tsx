"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, ImagePlaceholder, routes } from "../../ui";
import { categories } from "../posts";

// GitHub Pages has no server to store posts, so the form checks its input and says so.
// Wire `onSubmit` to a backend when posting goes live.
export default function WriteForm() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="hp-form"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <label>
        <span>분류</span>
        <select name="category" defaultValue={categories[1]}>
          {categories.slice(1).map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        <span>태그</span>
        <input name="tags" placeholder="#로즈마리 #베란다정원" maxLength={60} />
      </label>
      <label className="hp-form-wide">
        <span>제목</span>
        <input name="title" required maxLength={60} placeholder="이야기의 제목을 적어 주세요" />
      </label>
      <label className="hp-form-wide">
        <span>내용</span>
        <textarea name="body" required rows={8} maxLength={3000} placeholder="식물과 함께한 순간을 들려주세요" />
      </label>
      <div className="hp-form-wide">
        <span className="doc-label">사진</span>
        <ImagePlaceholder label="사진 첨부 (준비 중)" className="doc-upload" />
      </div>
      <div className="hp-form-wide hp-form-foot">
        <p role="status">
          {sent ? (
            "글 등록 기능을 준비하고 있어요. 작성한 내용은 저장되지 않으니 따로 보관해 주세요."
          ) : (
            <>
              올리기 전에{" "}
              <Link href={routes.communityRules} className="doc-inline-link">
                함께 지키는 약속
              </Link>
              을 확인해 주세요.
            </>
          )}
        </p>
        <button type="submit" className="cm-button">
          <Icon name="pen" size={15} />
          이야기 올리기
        </button>
      </div>
    </form>
  );
}
