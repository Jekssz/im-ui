"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { cn } from "../lib/utils"
import { Input } from "./primitives/input"
import { Label } from "./primitives/label"

export type SelectHorizontalOption<T extends string = string> = {
  value: T
  label: string
}

type SelectHorizontalProps<T extends string> = {
  options: readonly SelectHorizontalOption<T>[]
  value: T
  onValueChange: (value: T) => void
  /** Nome do grupo para leitores de tela */
  label: string
  className?: string
}

const item = "flex h-9 shrink-0 items-center whitespace-nowrap rounded-md px-3 text-sm"

export function SelectHorizontal<T extends string>({
  options,
  value,
  onValueChange,
  label,
  className,
}: SelectHorizontalProps<T>) {
  const name = useId()
  const rowRef = useRef<HTMLDivElement>(null)
  const [clipPath, setClipPath] = useState("inset(0 100% 0 0)")
  const [animate, setAnimate] = useState(false)

  // Mede o item selecionado, pois cada rótulo tem uma largura diferente
  useLayoutEffect(() => {
    const row = rowRef.current
    if (!row) return

    const measure = () => {
      const selected = row.querySelector<HTMLElement>("label:has(input:checked)")
      if (!selected) return setClipPath("inset(0 100% 0 0)")

      const left = selected.offsetLeft
      const right = row.offsetWidth - left - selected.offsetWidth
      // Usa o mesmo raio que o tema aplicou no item
      const radius = getComputedStyle(selected).borderTopLeftRadius
      setClipPath(`inset(0 ${right}px 0 ${left}px round ${radius})`)
    }

    measure()
    // Mede de novo se a fonte carregar ou o tamanho mudar
    const observer = new ResizeObserver(measure)
    observer.observe(row)
    return () => observer.disconnect()
  }, [value, options])

  // Liga a animação só depois da primeira pintura, para não animar ao abrir a tela
  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimate(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("w-fit max-w-full overflow-x-auto rounded-lg border bg-card p-1", className)}
    >
      <div ref={rowRef} className="relative flex w-max gap-1">
        {options.map((option) => (
          <Label
            key={option.value}
            className={cn(
              item,
              "relative cursor-pointer gap-0 font-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-inset has-focus-visible:ring-ring"
            )}
          >
            <Input
              type="radio"
              className="sr-only"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onValueChange(option.value)}
            />
            {option.label}
          </Label>
        ))}

        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 flex gap-1 bg-primary text-primary-foreground motion-reduce:transition-none",
            animate && "transition-[clip-path] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
          )}
          style={{ clipPath }}
        >
          {options.map((option) => (
            <div key={option.value} className={item}>
              {option.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
