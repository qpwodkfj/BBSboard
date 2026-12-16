import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Pagination({ page, totalPages, q }: { page: number; totalPages: number; q?: string }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => `/?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  // 현재 페이지 주변 최대 5개만 표시
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => start + i);

  const cell = "grid h-9 min-w-9 place-items-center px-2 text-[15px] transition-colors duration-200";
  return (
    <nav className="mt-10 flex items-center justify-center gap-1" aria-label="페이지 이동">
      {page > 1 ? (
        <Link href={href(page - 1)} className={cn(cell, "hover:text-primary-text")} aria-label="이전 페이지"><ChevronLeft className="size-4" /></Link>
      ) : (
        <span className={cn(cell, "opacity-30")}><ChevronLeft className="size-4" /></span>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            cell,
            p === page
              ? "font-bold text-ink shadow-[inset_0_-2px_0_var(--green-500)]"
              : "text-muted-foreground hover:text-ink",
          )}
        >
          {p}
        </Link>
      ))}
      {page < totalPages ? (
        <Link href={href(page + 1)} className={cn(cell, "hover:text-primary-text")} aria-label="다음 페이지"><ChevronRight className="size-4" /></Link>
      ) : (
        <span className={cn(cell, "opacity-30")}><ChevronRight className="size-4" /></span>
      )}
    </nav>
  );
}
