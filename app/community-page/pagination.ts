// Community feed ordering and paging. Pure functions: checked by pagination.check.ts.
// Paging: page 1 holds 5 posts (the featured post counts as one),
// later pages hold up to 6, and at most 5 page buttons are shown at a time.
export const firstPageSize = 5;
export const pageSize = 6;
export const maxButtons = 5;

export function pageCount(total: number) {
  return 1 + Math.ceil(Math.max(0, total - firstPageSize) / pageSize);
}

// Index range [start, end) of the posts on `page` (1-based), counting the featured post.
export function pageRange(page: number) {
  const start = page === 1 ? 0 : firstPageSize + (page - 2) * pageSize;
  return [start, start + (page === 1 ? firstPageSize : pageSize)] as const;
}

// The page numbers to show as buttons: a window of up to 5 that keeps `page` near the middle.
export function pageButtons(page: number, pages: number) {
  const first = Math.max(1, Math.min(page - Math.floor(maxButtons / 2), pages - maxButtons + 1));
  return Array.from({ length: Math.min(maxButtons, pages) }, (_, index) => first + index);
}

export function timeAgo(at: number, now = Date.now()) {
  const minutes = Math.floor((now - at) / 60000);
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간 전`;
  return `${Math.floor(minutes / 60 / 24)}일 전`;
}

// Feed order: the most-liked post first (newest wins a tie), then everything else newest first.
export function feedOrder<T extends { likes: number }>(newestFirst: T[]): T[] {
  const top = newestFirst.reduce<T | undefined>((best, post) => (!best || post.likes > best.likes ? post : best), undefined);
  return top ? [top, ...newestFirst.filter((post) => post !== top)] : [];
}
