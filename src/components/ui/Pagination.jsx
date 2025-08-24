import React, { useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Pagination component with numbered buttons and optional ellipses for large page counts.
 * Props:
 * - page: number (1-based)
 * - pageCount: total number of pages (>=1)
 * - onChange: (nextPage:number) => void
 * - maxButtons: max numeric buttons to show excluding first/last (default 7)
 * - className: container class (appends spacing/placement)
 */
export default function Pagination({ page = 1, pageCount = 1, onChange, maxButtons = 7, className = '', scrollToTop = true }) {
  const items = useMemo(() => {
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
    const p = clamp(page, 1, Math.max(1, pageCount))
    const total = Math.max(1, pageCount)
    if (total <= maxButtons + 2) {
      return Array.from({ length: total }, (_, i) => i + 1)
    }
    const side = Math.floor(maxButtons / 2)
    let start = p - side
    let end = p + side
    if (start < 2) { end += (2 - start); start = 2 }
    if (end > total - 1) { start -= (end - (total - 1)); end = total - 1 }
    start = Math.max(2, start); end = Math.min(total - 1, end)
    const pages = [1]
    if (start > 2) pages.push('…')
    for (let i = start; i <= end; i++) pages.push(i)
    if (end < total - 1) pages.push('…')
    pages.push(total)
    return pages
  }, [page, pageCount, maxButtons])

  if (pageCount <= 1) return null

  const handlePageChange = (newPage) => {
    if (scrollToTop) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
    }
    onChange?.(newPage)
  }

  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      {/* Previous button */}
      {page > 1 && (
        <button
          onClick={() => handlePageChange(page - 1)}
          className="inline-flex items-center justify-center rounded-lg border border-border/50 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 hover:border-primary/50 transition-all duration-200 hover:scale-105"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}

      {/* Page numbers */}
      {items.map((it, idx) => {
        if (it === '…') return (
          <span key={`ellipsis-${idx}`} className="px-3 py-2 text-sm text-muted-foreground select-none">…</span>
        )
        const n = it
        const active = n === page
        return (
          <button
            key={n}
            onClick={() => handlePageChange(n)}
            className={`inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-200 hover:scale-105 ${
              active 
                ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-primary shadow-lg' 
                : 'border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/50 hover:border-primary/50'
            }`}
            aria-current={active ? 'page' : undefined}
          >
            {n}
          </button>
        )
      })}

      {/* Next button */}
      {page < pageCount && (
        <button
          onClick={() => handlePageChange(page + 1)}
          className="inline-flex items-center justify-center rounded-lg border border-border/50 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 hover:border-primary/50 transition-all duration-200 hover:scale-105"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
