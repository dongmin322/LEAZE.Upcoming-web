import type { Metadata } from "next";
import DocPage, { DocSection, DraftNotice } from "../doc-page";
import { brand } from "../ui";

export const metadata: Metadata = { title: "이용약관" };

// SAMPLE COPY: placeholder terms for the prototype; replace with reviewed text before launch.
const articles: [string, string[]][] = [
  ["제1조 (목적)", [`이 약관은 ${brand}(이하 "서비스")가 제공하는 식물 도감, 레시피, 커뮤니티, 서재 기능의 이용 조건과 절차를 정합니다.`]],
  [
    "제2조 (서비스의 내용)",
    [
      "서비스는 원물의 향과 맛 정보, 블렌딩 레시피 만들기, 이용자 간 이야기 나눔 기능을 제공합니다.",
      "도감의 향·맛 수치와 수색은 화면 기획용 참고값이며, 실제 맛과 향은 원료와 우리는 방법에 따라 달라질 수 있습니다.",
    ],
  ],
  [
    "제3조 (건강 관련 안내)",
    [
      "서비스의 레시피는 향과 맛을 즐기기 위한 조합이며 질병의 예방이나 치료를 목적으로 하지 않습니다.",
      "임신·수유 중이거나 복용 중인 약, 알레르기가 있다면 마시기 전에 전문가와 상담해 주세요. 원물별 주의사항은 식물 도감에서 확인할 수 있습니다.",
    ],
  ],
  [
    "제4조 (이용자의 의무)",
    [
      "이용자는 타인의 권리를 침해하거나 사실과 다른 정보를 게시해서는 안 됩니다.",
      "커뮤니티 이용 시 ‘함께 지키는 약속’을 따라 주세요.",
    ],
  ],
  [
    "제5조 (게시물의 관리)",
    ["서비스는 약관이나 커뮤니티 약속에 어긋나는 게시물을 사전 통지 없이 숨기거나 삭제할 수 있습니다."],
  ],
  [
    "제6조 (저장 데이터)",
    [
      "서재에 저장한 레시피와 표지 사진은 이용자의 브라우저에만 보관됩니다. 브라우저 데이터를 지우면 함께 삭제되며, 서비스는 이를 복구할 수 없습니다.",
    ],
  ],
  ["제7조 (약관의 변경)", ["약관을 바꿀 때에는 적용일 7일 전부터 도움말의 공지사항으로 알려드립니다."]],
];

export default function TermsPage() {
  return (
    <DocPage photo="recipe" eyebrow="Terms of service" title="이용약관" description={`${brand}를 이용하기 전에 꼭 확인해 주세요.`}>
      <DraftNotice updated="2026.12.11" />
      {articles.map(([title, clauses], index) => (
        <DocSection key={title} id={`terms-${index + 1}`} title={title}>
          <ol className="doc-clauses">
            {clauses.map((clause) => (
              <li key={clause}>{clause}</li>
            ))}
          </ol>
        </DocSection>
      ))}
    </DocPage>
  );
}
