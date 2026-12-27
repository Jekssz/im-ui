"use client"

import { createContext, useContext, useLayoutEffect, useRef, useState, type ComponentProps } from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "./primitives/button"
import { cn } from "../lib/utils"

type TabsContextValue = {
  value: string
  setValue: (value: string) => void
  order: string[]
  setOrder: (order: string[]) => void
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabs() {
  const context = useContext(TabsContext)
  if (!context) throw new Error("Os subcomponentes de Tabs precisam estar dentro de Tabs.Root.")
  return context
}

type RootProps = Omit<ComponentProps<typeof TabsPrimitive.Root>, "value" | "defaultValue"> & {
  value?: string
  defaultValue?: string
}

function Root({ value, defaultValue = "", onValueChange, ...props }: RootProps) {
  const [internal, setInternal] = useState(defaultValue)
  const [order, setOrder] = useState<string[]>([])
  const current = value ?? internal

  function setValue(next: string) {
    setInternal(next)
    onValueChange?.(next)
  }

  return (
    <TabsContext.Provider value={{ value: current, setValue, order, setOrder }}>
      <TabsPrimitive.Root {...props} value={current} onValueChange={setValue} />
    </TabsContext.Provider>
  )
}

function List({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  const { value, order, setOrder } = useTabs()
  const ref = useRef<HTMLDivElement>(null)

  // Lê a ordem das abas para as setas saberem qual é a anterior e a próxima
  useLayoutEffect(() => {
    const triggers = ref.current?.querySelectorAll<HTMLElement>("[data-tab-value]:not(:disabled)")
    const next = Array.from(triggers ?? [], (el) => el.dataset.tabValue!)
    if (next.join("|") !== order.join("|")) setOrder(next)
  })

  // Mantém a aba ativa visível quando há rolagem
  useLayoutEffect(() => {
    ref.current
      ?.querySelector('[data-state="active"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [value])

  return (
    <TabsPrimitive.List
      {...props}
      ref={ref}
      className={cn("flex min-w-0 flex-1 gap-1 overflow-x-auto border-b border-neutral-200", className)}
    />
  )
}

function Trigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      {...props}
      data-tab-value={props.value}
      className={cn(
        "shrink-0 border-b-2 border-transparent px-4 py-3 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900 data-[state=active]:border-secondary data-[state=active]:text-red",
        className
      )}
    />
  )
}

function Content({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content {...props} className={cn("mt-5 space-y-5", className)} />
}

type ArrowProps = Omit<ComponentProps<typeof Button>, "onClick" | "children">

function Arrow({ step, ...props }: ArrowProps & { step: 1 | -1 }) {
  const { value, setValue, order } = useTabs()
  const target = order[order.indexOf(value) + step]

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={step === 1 ? "Próxima aba" : "Aba anterior"}
      {...props}
      className={cn("text-neutral-500 hover:bg-transparent hover:text-neutral-900 dark:hover:bg-transparent", props.className)}
      disabled={props.disabled || !target}
      onClick={() => target && setValue(target)}
    >
      {step === 1 ? <ChevronRight aria-hidden /> : <ChevronLeft aria-hidden />}
    </Button>
  )
}

const Previous = (props: ArrowProps) => <Arrow {...props} step={-1} />
const Next = (props: ArrowProps) => <Arrow {...props} step={1} />

// Setas com a mesma altura da List, para usar ao lado dela
function Navigation({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn("flex min-h-11.5 shrink-0 items-stretch self-stretch [&>button]:h-full border-b border-neutral-200", className)}
    >
      <Previous />
      <Next />
    </div>
  )
}

export const Tabs = { Root, List, Trigger, Content, Previous, Next, Navigation }