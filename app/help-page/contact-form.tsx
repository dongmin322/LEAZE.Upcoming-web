"use client";

import { useState } from "react";
import { apiCall } from "../auth";
import { Icon } from "../ui";

const topics = ["이용 문의", "오류 신고", "제안하기", "기타"];

// Inquiries go to the leaze-api Worker; the admin reads them on the admin page and replies by email by hand.
export default function ContactForm() {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  return (
    <form
      className="hp-form"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        setSending(true);
        try {
          await apiCall("/api/inquiries", {
            method: "POST",
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
          });
          form.reset();
          setStatus("문의가 접수됐어요. 확인 후 적어 주신 이메일로 답변드릴게요.");
        } catch (error) {
          setStatus(error instanceof Error ? error.message : "문의를 보내지 못했어요.");
        }
        setSending(false);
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
          {status || "보낸 문의와 이메일은 답변을 위해서만 쓰고, 처리가 끝나면 삭제해요."}
        </p>
        <button type="submit" className="cm-button" disabled={sending}>
          <Icon name="pen" size={15} />
          문의 보내기
        </button>
      </div>
    </form>
  );
}
