// Anchored to REQ-STR-003 (Paginación reutilizable centrada con selector de cantidad)
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 'all']

export function PaginationBar({
  currentPage,
  totalItems,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  itemLabel = 'elementos',
}) {
  const minOption = typeof pageSizeOptions[0] === 'number' ? pageSizeOptions[0] : 10
  if (totalItems <= minOption) return null

  const isAll = pageSize === 'all'
  const numericSize = isAll ? totalItems : Number(pageSize) || 10
  const totalPages = isAll ? 1 : Math.max(1, Math.ceil(totalItems / numericSize))
  const safePage = Math.min(Math.max(1, currentPage), totalPages)
  const startIndex = isAll ? 1 : (safePage - 1) * numericSize + 1
  const endIndex = isAll ? totalItems : Math.min(safePage * numericSize, totalItems)

  return (
    <div
      data-testid="pagination-bar"
      className="flex flex-col items-center justify-center gap-3 pt-4 border-t border-border/60 text-xs text-muted-foreground text-center"
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <span>
          {isAll ? (
            <>
              Mostrando <strong className="text-foreground">todos ({totalItems})</strong> {itemLabel}
            </>
          ) : (
            <>
              Mostrando <strong className="text-foreground">{startIndex}–{endIndex}</strong> de{' '}
              <strong className="text-foreground">{totalItems}</strong> {itemLabel}
            </>
          )}
        </span>

        {typeof onPageSizeChange === 'function' && (
          <div
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-secondary/40 p-1"
            role="group"
            aria-label="Cantidad por página"
          >
            <span className="px-2 text-[11px] font-semibold text-muted-foreground">Ver:</span>
            {pageSizeOptions.map((opt) => {
              const active = pageSize === opt
              return (
                <button
                  key={String(opt)}
                  type="button"
                  onClick={() => onPageSizeChange(opt)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/70'
                  }`}
                >
                  {opt === 'all' ? 'Todos' : opt}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {!isAll && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            className="h-8 px-2.5 gap-1 cursor-pointer"
          >
            <ChevronLeft className="size-3.5" />
            <span>Anterior</span>
          </Button>

          <span className="px-2 font-semibold text-foreground tabular-nums">
            Página {safePage} de {totalPages}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            className="h-8 px-2.5 gap-1 cursor-pointer"
          >
            <span>Siguiente</span>
            <ChevronRight className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  )
}

export default PaginationBar
