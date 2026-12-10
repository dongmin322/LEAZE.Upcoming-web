"use client";

import { useState } from "react";
import { Icon } from "../ui";

const topics = ["이용 문의", "오류 신고", "제안하기", "기타"];

// GitHub Pages has no server to receive messages, so the form only checks its input
// and says so. Wire `onSubmit` to a mail or form service when one exists.
export default function ContactForm() {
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
        <span>문의 유형</span>
        <select name="topic" defaultValue={topics[0]}>
          {topics.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </select>
      </label>
      <label>
        <span>답변 받을 이메일</span>
        <input name="email" type="email" required autoComplete="email" placeholder="name@example.com" />
      </label>
      <label className="hp-form-wide">
        <span>제목</span>
        <input name="title" required maxLength={80} placeholder="문의 제목을 입력해 주세요" />
      </label>
      <label className="hp-form-wide">
        <span>내용</span>
        <textarea name="body" required rows={5} maxLength={2000} placeholder="궁금한 점이나 불편한 점을 자세히 적어 주세요" />
      </label>
      <div className="hp-form-wide hp-form-foot">
        <p role="status">
          {sent
            ? "문의 접수 기능을 준비하고 있어요. 그동안은 커뮤니티 ‘질문’ 게시판을 이용해 주세요."
            : "문의 접수 기능을 준비하고 있어요. 입력한 내용은 전송되지 않아요."}
        </p>
        <button type="submit" className="cm-button">
          <Icon name="pen" size={15} />
          문의 보내기
        </button>
      </div>
    </form>
  );
}
