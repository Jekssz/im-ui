import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface HeaderRootProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export function HeaderRoot({ children, className, ...props }: HeaderRootProps) {
  return (
    <header
      {...props}
      className={cn(
        'sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur sm:px-7 lg:px-9',
        className,
      )}
    >
      {children}
    </header>
  );
}

