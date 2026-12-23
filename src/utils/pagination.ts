export type PageItem = number | "gap-start" | "gap-end";

/** 1 2 … 7 8: first, last, current and their neighbours, with gaps in between. */
export function getPageItems(page: number, pages: number): PageItem[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, 4, "gap-end", pages - 1, pages];
  if (page >= pages - 2) return [1, 2, "gap-start", pages - 3, pages - 2, pages - 1, pages];
  return [1, "gap-start", page - 1, page, page + 1, "gap-end", pages];
}
