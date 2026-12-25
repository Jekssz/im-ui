import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface DevFooterRootProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export function DevFooterRoot({ children, className, ...props }: DevFooterRootProps) {
  return (
    <footer {...props} className={cn('flex min-h-10 w-full items-center justify-center border-t border-border bg-background px-4', className)}>
      {children}
    </footer>
  );
}
