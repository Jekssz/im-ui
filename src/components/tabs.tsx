"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
} from "@remixicon/react"
import { cn } from "../lib/utils"
import { Tabs as TabsPrimitive } from "radix-ui"



// -----------------------------------------------------------------------------
// Context
// -----------------------------------------------------------------------------

interface TabsContextValue {
  value?: string
  onValueChange: (value: string) => void
  navigation: boolean
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

function useTabsContext() {
  const context = React.useContext(TabsContext)

  if (!context) {
    throw new Error("Tabs components must be used within Tabs")
  }

  return context
}

// -----------------------------------------------------------------------------
// Tabs Root
// -----------------------------------------------------------------------------

export interface TabsRootProps
  extends React.ComponentProps<typeof TabsPrimitive.Root> {
  navigation?: boolean
}

function TabsRoot({
  className,
  orientation = "horizontal",
  navigation = false,
  value,
  defaultValue,
  onValueChange,
  ...props
}: TabsRootProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)

  const currentValue = value ?? internalValue

  const handleValueChange = React.useCallback(
    (nextValue: string) => {
      if (value === undefined) {
        setInternalValue(nextValue)
      }

      onValueChange?.(nextValue)
    },
    [value, onValueChange]
  )

  const contextValue = React.useMemo(
    () => ({
      value: currentValue,
      onValueChange: handleValueChange,
      navigation,
    }),
    [currentValue, handleValueChange, navigation]
  )

  return (
    <TabsContext.Provider value={contextValue}>
      <TabsPrimitive.Root
        data-slot="tabs"
        data-orientation={orientation}
        orientation={orientation}
        value={currentValue}
        onValueChange={handleValueChange}
        className={cn(
          "group/tabs flex gap-2 data-[orientation=horizontal]:flex-col",
          className
        )}
        {...props}
      />
    </TabsContext.Provider>
  )
}

// -----------------------------------------------------------------------------
// Tabs List
// -----------------------------------------------------------------------------

const tabsListVariants = cva(
  [
    "group/tabs-list inline-flex w-fit items-center justify-center",
    "text-muted-foreground",
    "group-data-[orientation=horizontal]/tabs:h-12",
    "group-data-[orientation=vertical]/tabs:h-fit",
    "group-data-[orientation=vertical]/tabs:flex-col",
    "data-[variant=line]:rounded-none",
    "flex w-full max-h-fit justify-baseline",
    "outline-none border-b border-neutral-200",
    "bg-transparent p-0",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-transparent",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface TabsListProps
  extends React.ComponentProps<typeof TabsPrimitive.List>,
    VariantProps<typeof tabsListVariants> {}

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsListProps) {
  const { value, onValueChange, navigation } = useTabsContext()

  // Identifica automaticamente os valores dos TabsTrigger
  const tabValues = React.Children.toArray(children)
    .filter(React.isValidElement)
    .map((child) => {
      return (
        child.props as {
          value?: string
        }
      ).value
    })
    .filter((item): item is string => Boolean(item))

  const currentIndex = tabValues.indexOf(value ?? "")

  const hasPrevious = currentIndex > 0
  const hasNext =
    currentIndex >= 0 && currentIndex < tabValues.length - 1

  const navigate = (direction: "previous" | "next") => {
    const nextIndex =
      direction === "previous"
        ? currentIndex - 1
        : currentIndex + 1

    const nextValue = tabValues[nextIndex]

    if (nextValue) {
      onValueChange(nextValue)
    }
  }

  const list = (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(
        tabsListVariants({ variant }),
        navigation && "min-w-0 flex-1",
        className
      )}
      {...props}
    >
      {children}
    </TabsPrimitive.List>
  )

  if (!navigation || tabValues.length <= 1) {
    return list
  }

  return (
    <div className="flex w-full items-center">
      <div className="min-w-0 flex-1">
        {list}
      </div>

      <div className="flex mr-auto shrink-0 items-center gap-1 border-b border-neutral-200 h-12">
        <button
          type="button"
          aria-label="Aba anterior"
          disabled={!hasPrevious}
          onClick={() => navigate("previous")}
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-md",
            "bg-transparent text-muted-foreground",
            "transition-colors hover:bg-muted hover:text-foreground",
            "disabled:pointer-events-none disabled:opacity-30",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-ring"
          )}
        >
          <RiArrowLeftSLine size={21} />
        </button>

        <button
          type="button"
          aria-label="Próxima aba"
          disabled={!hasNext}
          onClick={() => navigate("next")}
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-md",
            "bg-transparent text-muted-foreground",
            "transition-colors hover:bg-muted hover:text-foreground",
            "disabled:pointer-events-none disabled:opacity-30",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-ring"
          )}
        >
          <RiArrowRightSLine size={21} />
        </button>
      </div>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Tabs Trigger
// -----------------------------------------------------------------------------

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        [
          "relative z-0 inline-flex flex-row items-center justify-center",
          "h-12 min-w-38 max-w-fit shrink-0",
          "gap-1.5 whitespace-nowrap",
          "px-4 py-3 text-sm font-medium",

          "bg-transparent",
          "data-[state=active]:bg-transparent",

          "text-foreground/60",
          "hover:text-foreground",
          "data-[state=active]:text-secondary",

          "outline-none focus:outline-none",
          "focus-visible:outline-none",
          "focus-visible:ring-0",
          "shadow-none data-[state=active]:shadow-none",

          "disabled:pointer-events-none disabled:opacity-50",

          "group-data-[orientation=vertical]/tabs:w-full",
          "group-data-[orientation=vertical]/tabs:justify-start",

          "dark:text-muted-foreground",
          "dark:hover:text-foreground",
          "dark:data-[state=active]:text-secondary",

          // Indicador ativo
          "after:absolute after:z-10 after:content-['']",
          "after:bg-secondary after:opacity-0",
          "after:transition-opacity",

          "group-data-[orientation=horizontal]/tabs:after:inset-x-0",
          "group-data-[orientation=horizontal]/tabs:after:-bottom-px",
          "group-data-[orientation=horizontal]/tabs:after:h-0.5",

          "group-data-[orientation=vertical]/tabs:after:inset-y-0",
          "group-data-[orientation=vertical]/tabs:after:-right-1",
          "group-data-[orientation=vertical]/tabs:after:w-0.5",

          "data-[state=active]:after:opacity-100",

          "[&_svg]:pointer-events-none",
          "[&_svg]:shrink-0",
          "[&_svg:not([class*='size-'])]:size-4",
        ].join(" "),
        className
      )}
      {...props}
    />
  )
}

// -----------------------------------------------------------------------------
// Tabs Content
// -----------------------------------------------------------------------------

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 bg-transparent outline-none", className)}
      {...props}
    />
  )
}

// -----------------------------------------------------------------------------
// Exports
// -----------------------------------------------------------------------------

const Tabs = Object.assign(TabsRoot, {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
})

export {
  Tabs,
  TabsRoot,
  TabsList,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
}
