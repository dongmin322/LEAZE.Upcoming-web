import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen } from "../auth-screen";
import SignupScreen from "./signup-screen";

export const metadata: Metadata = { title: "회원가입", robots: { index: false } };

// ME-01-002 회원가입: email + password with nickname and consents in one form, or Google then nickname and consents (F-21). ?next= is kept.
export default function SignupPage() {
  return (
    <AuthScreen
      image="signup"
      eyebrow="Join us"
      title={
        <>
          식물과 함께하는
          <br />
          새로운 이야기를 시작하세요.
        </>
      }
      description={
        <>
          좋아하는 식물과 블렌딩 티를 기록하고,
          <br />
          다른 사람들의 레시피와 이야기를 만나보세요.
        </>
      }
      cardTitle="회원가입"
    >
      <Suspense>
        <SignupScreen />
      </Suspense>
    </AuthScreen>
  );
}
