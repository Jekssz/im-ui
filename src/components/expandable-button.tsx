"use client"

import type { ComponentProps, ReactNode } from "react"
import { Button } from "./primitives/button"
import { cn } from "../lib/utils"

type ExpandableButtonProps = Omit<ComponentProps<typeof Button>, "asChild" | "size"> & {
  icon: ReactNode
  /** Texto do botão */
  children: ReactNode
  /**
   * hover: só o ícone, abre ao passar o mouse (padrão)
   * expanded: sempre mostra o texto
   * icon: sempre só o ícone
   */
  content?: "hover" | "expanded" | "icon"
}

export function ExpandableButton({
  icon,
  children,
  content = "hover",
  className,
  type = "button",
  ...props
}: ExpandableButtonProps) {
  return (
    <Button
      {...props}
      type={type}
      className={cn("group/expand min-w-9 gap-0 px-0 has-[>svg]:px-0", className)}
    >
      <span aria-hidden className="flex w-8.5 shrink-0 items-center justify-center [&_svg]:size-4">
        {icon}
      </span>

      {/* A coluna vai de 0fr a 1fr, animando até a largura real do texto */}
      <span
        className={cn(
          "grid transition-[grid-template-columns,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          content === "expanded" ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0",
          content === "hover" &&
            "group-hover/expand:grid-cols-[1fr] group-hover/expand:opacity-100 group-focus-visible/expand:grid-cols-[1fr] group-focus-visible/expand:opacity-100"
        )}
      >
        {/* O texto continua no DOM, então leitores de tela sempre leem o nome */}
        <span className="min-w-0 overflow-hidden whitespace-nowrap">
          <span className="block pr-3">{children}</span>
        </span>
      </span>
    </Button>
  )
}
