import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen } from "../auth-screen";
import LoginScreen from "./login-screen";

export const metadata: Metadata = { title: "로그인", robots: { index: false } };

// ME-01-001 로그인. ?next=<route> is where to go afterwards (화면 상태 정의: 로그인 필요).
export default function LoginPage() {
  return (
    <AuthScreen
      image="login"
      eyebrow="A little nature, every day"
      title="다시, 식물의 이야기로"
      description={
        <>
          당신의 하루에,
          <br />
          식물이 건네는 조용한 시간을 더해보세요.
        </>
      }
      cardTitle="로그인"
    >
      {/* useSearchParams (?next=) needs a Suspense boundary in a static export. */}
      <Suspense>
        <LoginScreen />
      </Suspense>
    </AuthScreen>
  );
}
