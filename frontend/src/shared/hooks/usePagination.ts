import { useMemo, useState } from "react";

export interface UsePaginationOptions {
  total: number;
  pageSize?: number;
  initialPage?: number;
}

export function usePagination({
  total,
  pageSize = 12,
  initialPage = 1,
}: UsePaginationOptions) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const [rawPage, setPage] = useState(initialPage);
  const page = Math.min(Math.max(1, rawPage), totalPages);

  const range = useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return { start, end };
  }, [page, pageSize]);

  return {
    page,
    setPage,
    pageSize,
    totalPages,
    range,
    canPrev: page > 1,
    canNext: page < totalPages,
    prev: () => setPage((p) => Math.max(1, Math.min(p, totalPages) - 1)),
    next: () => setPage((p) => Math.min(totalPages, Math.max(1, p) + 1)),
  };
}
