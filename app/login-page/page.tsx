import type { Metadata } from "next";
import LoginReturn from "./login-return";

export const metadata: Metadata = { title: "로그인", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="cm-page">
      <div className="shell cmd-layout">
        <LoginReturn />
      </div>
    </main>
  );
}
