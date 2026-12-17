// Anchored to REQ-ALU-007

export function AlumnosSearchBar({ searchTerm, onSearchChange }) {
  return (
    <div className="flex-1 min-w-[260px]">
      <label
        htmlFor="buscar-alumnos-input"
        className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5"
      >
        Buscar alumnos
      </label>
      <div className="relative w-full">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
          🔍
        </span>
        <input
          id="buscar-alumnos-input"
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar por nombre, usuario (@) o correo..."
          className="w-full bg-background border border-border rounded-xl pl-10 pr-9 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground cursor-pointer p-1"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}
