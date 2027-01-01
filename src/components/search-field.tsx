"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import { Pin, Search, X } from "lucide-react"
import { cn } from "../lib/utils"
import { Input } from "./primitives/input"

export type SearchFieldOption<T extends string = string> = {
  value: T
  label: string
  /** Texto entre o campo e o termo, ex.: "é", "começa com" */
  operator: string
  /** Limpa o termo antes de buscar, ex.: tirar pontos do CPF */
  transform?: (query: string) => string
}

/** `field` só vem preenchido quando há `options` */
export type SearchFieldResult<T extends string = string> = { field?: T; query: string }

type SearchFieldProps<T extends string> = {
  /** Sem opções, vira um input de busca simples */
  options?: readonly SearchFieldOption<T>[]
  onSearch: (result: SearchFieldResult<T> | null) => void
  defaultValue?: SearchFieldResult<T>
  pinned?: T
  /** Se informado, mostra o botão de fixar um campo no topo */
  onPinnedChange?: (field: T | undefined) => void
  placeholder?: string
  /** Mostra só um botão que abre o input ao clicar */
  collapsible?: boolean
  className?: string
}

const chip = "whitespace-nowrap rounded-md bg-muted px-2 py-1 text-foreground"

export function SearchField<T extends string>({
  options = [],
  onSearch,
  defaultValue,
  pinned,
  onPinnedChange,
  placeholder = "Buscar",
  collapsible = false,
  className,
}: SearchFieldProps<T>) {
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState(defaultValue?.query ?? "")
  const [field, setField] = useState<T | undefined>(defaultValue?.field)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [opened, setOpened] = useState(false)
  // Indica se há uma busca aplicada
  const applied = useRef(Boolean(defaultValue?.query))

  // O campo fixado aparece primeiro
  const sorted = [...options].sort(
    (a, b) => Number(b.value === pinned) - Number(a.value === pinned)
  )
  const selected = options.find((o) => o.value === field)
  const hasOptions = options.length > 0
  const expanded = hasOptions && open && query.trim() !== ""

  function search(result: SearchFieldResult<T> | null) {
    applied.current = result !== null
    onSearch(result)
  }

  // Volta a ser botão quando o input perde o foco sem texto
  function collapse() {
    setOpened(false)
    setQuery("")
    setField(undefined)
    if (applied.current) search(null)
  }

  function choose(option: SearchFieldOption<T>) {
    const term = query.trim()
    const clean = option.transform ? option.transform(term) : term
    if (!clean) return
    setField(option.value)
    setQuery(clean)
    setOpen(false)
    search({ field: option.value, query: clean })
  }

  function clear() {
    setQuery("")
    setField(undefined)
    setOpen(false)
    search(null)
    inputRef.current?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (collapsible && event.key === "Escape" && !query.trim()) return collapse()
    if (!hasOptions) {
      if (event.key !== "Enter") return
      event.preventDefault()
      const term = query.trim()
      return search(term ? { query: term } : null)
    }
    if (event.key === "Escape") return setOpen(false)
    if (event.key === "Backspace" && !query && field) return clear()
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      setOpen(true)
      setActive((i) => (i + step + sorted.length) % sorted.length)
    }
    if (event.key === "Enter") {
      event.preventDefault()
      const option = expanded ? sorted[active] : selected
      if (option) choose(option)
    }
  }

  const collapsed = collapsible && !opened && !query && !field

  return (
    <div
      className={cn(
        "relative w-full min-w-10 max-w-md text-sm transition-[max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        !collapsed && "border",
        className,
        collapsed && "max-w-10"
      )}
    >
      {/* Fechado: o botão cobre o campo, que já existe para poder crescer */}
      {collapsed && (
        <button
          type="button"
          aria-label={placeholder}
          onClick={() => {
            setOpened(true)
            inputRef.current?.focus()
          }}
          className="absolute inset-0 flex items-center justify-center z-10 h-10 w-10 cursor-pointer rounded-md outline-none border bg-background shadow-xs hover:bg-accent"
        >
          <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </button>
      )}
      <div className="flex h-10 items-center gap-2 overflow-hidden rounded-md bg-background px-2.75 focus-within:border-foreground">
        <Search aria-hidden className="size-4 shrink-0" />
        {selected && <span className={cn(chip, "max-w-[55%] truncate")}>{selected.label}</span>}
        <Input
          ref={inputRef}
          role={hasOptions ? "combobox" : "searchbox"}
          aria-label={selected ? `Buscar por ${selected.label}` : placeholder}
          aria-expanded={hasOptions ? expanded : undefined}
          aria-controls={hasOptions ? listId : undefined}
          aria-activedescendant={expanded ? `${listId}-${active}` : undefined}
          autoComplete="off"
          className={cn(
            "h-auto w-auto min-w-0 flex-1 rounded-none border-0 bg-transparent px-0 py-0 text-sm shadow-none outline-none transition-opacity focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent",
            collapsed && "opacity-0"
          )}
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
            setActive(Math.max(0, sorted.findIndex((o) => o.value === field)))
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(query !== "" && !field)}
          tabIndex={collapsed ? -1 : undefined}
          aria-hidden={collapsed || undefined}
          onBlur={() => {
            setOpen(false)
            if (collapsible && !query.trim()) collapse()
          }}
        />
        {(query || field) && (
          <button type="button" aria-label="Limpar busca" onClick={clear}>
            <X className="size-4" />
          </button>
        )}
      </div>

      {expanded && (
        <ul
          id={listId}
          role="listbox"
          // Mantém o foco no input ao clicar na lista
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-50 mt-1 max-h-80 overflow-y-auto rounded-md bg-popover py-1 text-popover-foreground shadow-lg"
        >
          {sorted.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(option)}
              className={cn(
                "group flex cursor-pointer items-center gap-2 px-4 py-2",
                index === active && "bg-muted/60"
              )}
            >
              <span className={chip}>{option.label}</span>
              <span className="whitespace-nowrap text-muted-foreground">{option.operator}</span>
              <span className="truncate">{query.trim()}</span>
              {onPinnedChange && (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={pinned === option.value ? `Desafixar ${option.label}` : `Fixar ${option.label}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    onPinnedChange(pinned === option.value ? undefined : option.value)
                  }}
                  className={cn(
                    "ml-auto shrink-0 opacity-0 group-hover:opacity-100 hover:bg-accent hover:text-accent-foreground",
                    pinned === option.value && "opacity-100"
                  )}
                >
                  <Pin className={cn("size-4", pinned === option.value && "fill-current")} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}