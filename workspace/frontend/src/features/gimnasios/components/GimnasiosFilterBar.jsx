// Anchored to REQ-GYM-006
import { HStack } from '@/components/ui/HStack'

export function GimnasiosFilterBar({
  filterStatus,
  onFilterChange,
  totalCount,
  activeCount,
  inactiveCount,
}) {
  return (
    <HStack className="gap-2 border-b border-border/60 pb-3 flex-wrap">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-2">
        Filtrar:
      </span>
      <button
        onClick={() => onFilterChange('ALL')}
        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
          filterStatus === 'ALL'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'bg-card text-muted-foreground hover:text-foreground border border-border'
        }`}
      >
        Todas ({totalCount})
      </button>
      <button
        onClick={() => onFilterChange('ACTIVE')}
        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
          filterStatus === 'ACTIVE'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'bg-card text-muted-foreground hover:text-foreground border border-border'
        }`}
      >
        Dadas de alta ({activeCount})
      </button>
      <button
        onClick={() => onFilterChange('INACTIVE')}
        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
          filterStatus === 'INACTIVE'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'bg-card text-muted-foreground hover:text-foreground border border-border'
        }`}
      >
        Dadas de baja ({inactiveCount})
      </button>
    </HStack>
  )
}
