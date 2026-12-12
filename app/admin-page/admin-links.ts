import { allPosts } from "../community-page/posts";
import { routes } from "../ui";

// Sample posts are static pages; members' posts open on the single ?id= page.
export const sampleIds = new Set(allPosts.map((post) => post.id));
export const postLink = (id: string) =>
  sampleIds.has(id) ? `${routes.community}/${id}` : `${routes.communityMine}?id=${encodeURIComponent(id)}`;
export const sampleTitle = (id: string) => allPosts.find((post) => post.id === id)?.title;

export const dateText = (ms: number) => new Date(ms).toLocaleDateString("ko-KR");
