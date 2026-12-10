import type { Metadata } from "next";
import Link from "next/link";
import DocPage, { DocSection } from "../../doc-page";
import { Icon, routes } from "../../ui";

export const metadata: Metadata = { title: "함께 지키는 약속 · 커뮤니티" };

const promises = [
  ["다정하게 말해요", "처음 식물을 키우는 사람도, 오래 가꾼 사람도 함께해요. 서로의 속도를 존중해 주세요."],
  ["경험은 경험으로", "효능을 단정하거나 치료를 권하는 글은 올리지 않아요. ‘제 경우엔 이랬어요’처럼 나눠 주세요."],
  ["사진과 글은 내 것으로", "직접 찍은 사진과 직접 쓴 글을 올려 주세요. 다른 사람의 것을 쓸 때는 출처와 허락을 꼭 밝혀 주세요."],
  ["정보는 지켜요", "연락처, 주소처럼 나나 다른 사람을 알아볼 수 있는 정보는 올리지 않아요."],
  ["광고는 정중히 사양해요", "판매 홍보나 외부 링크로 유도하는 글은 숨김 처리될 수 있어요."],
];

export default function CommunityRulesPage() {
  return (
    <DocPage
      eyebrow="Community guide"
      title={
        <>
          처음 오셨나요?
          <br />
          함께 지키는 약속
        </>
      }
      description="모두가 편안한 초록 공간을 위해 다섯 가지만 기억해 주세요."
    >
      <DocSection id="rules-list" title="다섯 가지 약속">
        <ol className="doc-promises">
          {promises.map(([title, body], index) => (
            <li key={title}>
              <span className="step-number">0{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </DocSection>
      <DocSection id="rules-next" title="이제 이야기를 나눠 볼까요?">
        <div className="doc-links">
          <Link href={routes.communityWrite} className="cm-button">
            <Icon name="pen" size={15} />
            글쓰기
          </Link>
          <Link href={routes.community} className="text-link">
            커뮤니티로 돌아가기
            <Icon name="arrow" size={15} />
          </Link>
        </div>
      </DocSection>
    </DocPage>
  );
}
