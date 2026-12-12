import type { Metadata } from "next";
import AdminBoard from "./admin-board";

export const metadata: Metadata = { title: "관리자", robots: { index: false } };

// Moderation: reports on posts and comments, and contact-form inquiries. The page itself is public
// (static export), but the Worker answers only an admin's token (users.is_admin).
export default function AdminPage() {
  return (
    <main className="cm-page">
      <AdminBoard />
    </main>
  );
}
