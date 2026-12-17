// Anchored to REQ-PRG-004, REQ-PRG-012
import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check } from 'lucide-react'

export function FilterCustomSelect({
  id,
  ariaLabel,
  value,
  options = [],
  onChange,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  const selectedOpt = options.find((o) => String(o.value) === String(value)) || options[0]

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  return (
    <div ref={containerRef} className="relative w-full">
      <select
        id={id}
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="sr-only"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title={selectedOpt ? selectedOpt.label : ''}
        className="w-full min-h-10 flex items-center justify-between bg-background border border-border hover:border-primary/60 hover:bg-secondary/40 rounded-xl px-3 py-2 text-xs font-semibold text-foreground transition-all shadow-sm cursor-pointer"
      >
        <span className="flex-1 text-center truncate">
          {selectedOpt ? selectedOpt.label : ''}
        </span>
        <ChevronDown
          className={`size-4 text-muted-foreground shrink-0 ml-1.5 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-primary' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1.5 w-full bg-popover border border-border rounded-xl shadow-2xl z-50 overflow-hidden max-h-64 overflow-y-auto divide-y divide-border/60">
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value)
            return (
              <button
                key={opt.value}
                type="button"
                title={opt.label}
                onClick={() => {
                  onChange(String(opt.value))
                  setIsOpen(false)
                }}
                className={`w-full px-3 py-2.5 flex items-center justify-between text-xs transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-primary/15 text-primary font-bold'
                    : 'text-popover-foreground hover:bg-secondary/60 hover:text-primary font-medium'
                }`}
              >
                <span className="flex-1 text-center truncate">{opt.label}</span>
                {isSelected && <Check className="size-3.5 text-primary shrink-0 ml-1.5" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
