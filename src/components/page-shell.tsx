import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export interface PageShellProps {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function PageShell({ title, actions, children, className }: PageShellProps) {
  return (
    <main className={cn("mx-auto w-full max-w-6xl px-6 py-8", className)}>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </header>
      <div>{children}</div>
    </main>
  );
}
