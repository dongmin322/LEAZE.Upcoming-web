import type { Metadata } from "next";
import DocPage, { DocSection, DraftNotice } from "../doc-page";
import { brand } from "../ui";

export const metadata: Metadata = { title: "개인정보처리방침" };

// Written to match what the site actually does today: Google login (account id only) or email + password, community posts on the
// leaze-api Worker (Cloudflare), other notes in localStorage, fonts from Google Fonts. Update it when that changes.
const sections: [string, string[]][] = [
  [
    "1. 수집하는 정보",
    [
      `${brand}는 회원가입 시 닉네임과 필수 동의 시각을 저장합니다.`,
      "이메일로 가입한 회원은 이메일 주소와 비밀번호를 저장합니다. 비밀번호는 되돌릴 수 없는 방식으로 변환(암호화)해 보관하며, 원래 비밀번호는 운영자도 알 수 없습니다. 이메일은 로그인 아이디로만 쓰고 메일을 보내지 않습니다.",
      `구글 계정으로 가입한 회원은 구글이 알려주는 계정 식별 번호만 받아 저장합니다. 구글 계정의 이름·이메일·프로필 사진은 받지 않습니다.`,
      "로그인 상태를 확인하기 위한 정보(유효기간 1일)가 서버에 저장됩니다.",
      "커뮤니티에 올린 이야기(분류, 제목, 내용, 태그, 올린 시각, 작성자 이름)는 모든 방문자가 볼 수 있도록 서버에 저장됩니다. 이야기에 개인정보를 적지 말아 주세요.",
      "문의하기 양식은 아직 접수 기능이 없어, 입력한 내용은 어디에도 전송되거나 저장되지 않습니다.",
    ],
  ],
  [
    "2. 브라우저에 저장되는 정보",
    [
      "서재에 저장한 레시피, 원물 비율, 표지 사진, 커뮤니티 댓글, 로그인 토큰은 이용자의 브라우저 저장 공간(localStorage)에만 보관됩니다.",
      "이 정보는 서비스 운영자도 볼 수 없으며, 브라우저 설정에서 사이트 데이터를 지우면 바로 삭제됩니다.",
    ],
  ],
  [
    "3. 외부 서비스",
    [
      "글꼴은 Google Fonts에서 불러옵니다. 이 과정에서 접속 IP 주소 등 기본 접속 정보가 Google에 전달될 수 있습니다.",
      "사이트는 GitHub Pages로 제공되며, GitHub가 서비스 운영을 위해 접속 기록을 처리할 수 있습니다.",
      "구글 계정으로 로그인하면, 로그인 과정에서 Google이 이용자의 로그인 사실을 처리합니다.",
      "회원 정보와 커뮤니티 이야기는 Cloudflare(해외 사업자)의 서버에 저장되며, 과도한 요청을 막기 위해 접속 IP 주소가 잠시 처리될 수 있습니다.",
    ],
  ],
  [
    "4. 이용자의 권리",
    [
      "브라우저에 저장된 정보는 이용자가 언제든 직접 확인하고 삭제할 수 있습니다.",
      "올린 이야기는 로그인한 계정으로 언제든 수정하거나 삭제할 수 있습니다.",
      "회원 정보 페이지에서 회원 탈퇴를 하면 이메일·비밀번호 또는 계정 식별 번호, 닉네임, 로그인 정보, 내가 올린 이야기가 즉시 삭제됩니다.",
    ],
  ],
  [
    "5. 방침의 변경",
    ["문의 접수처럼 정보를 수집하는 기능이 새로 생기면, 시행 전에 이 방침을 고치고 공지사항으로 알려드립니다."],
  ],
];

export default function PrivacyPage() {
  return (
    <DocPage
      eyebrow="Privacy policy"
      title="개인정보처리방침"
      description="어떤 정보가 어디에 저장되는지 투명하게 알려드려요."
    >
      <DraftNotice updated="2026.12.11" />
      {sections.map(([title, items], index) => (
        <DocSection key={title} id={`privacy-${index + 1}`} title={title}>
          <ul className="doc-clauses">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </DocSection>
      ))}
    </DocPage>
  );
}
