import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage?: number;
  onPageChange?: (page: number) => void;
  visibleCount: number;
  totalCount: number;
  totalPages: number;
  itemLabel: string;
  startIndex?: number;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

export default function Pagination({
  currentPage = 1,
  onPageChange,
  visibleCount,
  totalCount,
  totalPages,
  itemLabel,
  startIndex,
  pageSize = 10,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
}: PaginationProps) {
  const actualStart = startIndex ?? (visibleCount > 0 ? (currentPage - 1) * pageSize + 1 : 0);
  const actualEnd = Math.min(actualStart + visibleCount - 1, totalCount);

  // Generate page numbers around currentPage
  const maxButtons = 5;
  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, startPage + maxButtons - 1);
  if (endPage - startPage + 1 < maxButtons) {
    startPage = Math.max(1, endPage - maxButtons + 1);
  }

  const pageNumbers: number[] = [];
  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row">
      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
        <p>
          Showing{" "}
          <strong className="font-semibold text-slate-800">
            {totalCount === 0 ? 0 : actualStart}
          </strong>{" "}
          to{" "}
          <strong className="font-semibold text-slate-800">
            {actualEnd}
          </strong>{" "}
          of{" "}
          <strong className="font-semibold text-slate-800">
            {totalCount.toLocaleString("en-US")}
          </strong>{" "}
          {itemLabel}
        </p>

        {onPageSizeChange && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="hidden sm:inline">Show:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 shadow-2xs focus:border-blue-500 focus:outline-none cursor-pointer"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        {/* Previous Button */}
        <button
          type="button"
          disabled={currentPage <= 1 || !onPageChange}
          onClick={() => onPageChange?.(currentPage - 1)}
          aria-label="Previous page"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:border-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2} />
        </button>

        {/* First page if far */}
        {startPage > 1 && (
          <>
            <button
              type="button"
              onClick={() => onPageChange?.(1)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              1
            </button>
            {startPage > 2 && <span className="px-1 text-slate-400">&hellip;</span>}
          </>
        )}

        {/* Page numbers */}
        {pageNumbers.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange?.(page)}
            aria-current={page === currentPage ? "page" : undefined}
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold transition ${
              page === currentPage
                ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                : "border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {page}
          </button>
        ))}

        {/* Last page if far */}
        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="px-1 text-slate-400">&hellip;</span>}
            <button
              type="button"
              onClick={() => onPageChange?.(totalPages)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              {totalPages}
            </button>
          </>
        )}

        {/* Next Button */}
        <button
          type="button"
          disabled={currentPage >= totalPages || !onPageChange}
          onClick={() => onPageChange?.(currentPage + 1)}
          aria-label="Next page"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:border-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
