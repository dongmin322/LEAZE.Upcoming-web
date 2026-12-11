// Community feed paging: page 1 holds 5 posts (the featured post counts as one),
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
